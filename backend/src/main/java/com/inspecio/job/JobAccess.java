package com.inspecio.job;

import com.inspecio.common.ApiException;
import com.inspecio.user.User;

/** Who may see or act on a job. Kept separate so every service applies identical rules. */
public final class JobAccess {

    private JobAccess() {
    }

    public static boolean canView(User viewer, Job job) {
        if (viewer.isAdmin()) {
            return true;
        }
        if (viewer.isClient()) {
            return job.isOwnedBy(viewer);
        }
        return job.isAssignedTo(viewer) || job.getStatus() == JobStatus.LISTED;
    }

    /** Parties who take part in the job (plus admins) can see its inspection details and report. */
    public static boolean isParticipant(User viewer, Job job) {
        return viewer.isAdmin() || job.isOwnedBy(viewer) || job.isAssignedTo(viewer);
    }

    /** Contact details are shared only between the client and the inspector who took the job. */
    public static boolean canSeeContacts(User viewer, Job job) {
        return isParticipant(viewer, job);
    }

    public static void requireView(User viewer, Job job) {
        if (!canView(viewer, job)) {
            // 404 rather than 403 so job ids cannot be probed.
            throw ApiException.notFound("Job");
        }
    }

    public static void requireParticipant(User viewer, Job job) {
        if (!isParticipant(viewer, job)) {
            throw ApiException.notFound("Job");
        }
    }

    public static void requireOwner(User viewer, Job job) {
        requireView(viewer, job);
        if (!job.isOwnedBy(viewer)) {
            throw ApiException.forbidden("Only the client who posted this job can do that");
        }
    }

    public static void requireAssignedInspector(User viewer, Job job) {
        requireView(viewer, job);
        if (!job.isAssignedTo(viewer)) {
            throw ApiException.forbidden("Only the inspector assigned to this job can do that");
        }
    }
}
