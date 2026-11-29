package com.inspecio.inspection;

import java.util.List;

import com.inspecio.common.ApiException;
import com.inspecio.inspection.InspectionDtos.CreateItemRequest;
import com.inspecio.inspection.InspectionDtos.ItemResponse;
import com.inspecio.job.Job;
import com.inspecio.job.JobAccess;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobMapper;
import com.inspecio.job.JobService;
import com.inspecio.job.JobStatus;
import com.inspecio.notification.NotificationService;
import com.inspecio.notification.NotificationType;
import com.inspecio.storage.StorageService;
import com.inspecio.user.User;
import com.inspecio.user.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class InspectionService {

    private final InspectionItemRepository items;
    private final JobService jobService;
    private final UserService users;
    private final StorageService storage;
    private final JobMapper jobMapper;
    private final NotificationService notifications;

    public InspectionService(InspectionItemRepository items, JobService jobService, UserService users,
            StorageService storage, JobMapper jobMapper, NotificationService notifications) {
        this.items = items;
        this.jobService = jobService;
        this.users = users;
        this.storage = storage;
        this.jobMapper = jobMapper;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> list(Long userId, Long jobId, CheckType checkType) {
        User user = users.require(userId);
        Job job = jobService.load(jobId);
        JobAccess.requireParticipant(user, job);
        List<InspectionItem> result = checkType == null
                ? items.findByJobIdOrderByIdAsc(jobId)
                : items.findByJobIdAndCheckTypeOrderByIdAsc(jobId, checkType);
        // Clients only see a check once the inspector has submitted it.
        return result.stream()
                .filter(item -> !job.isOwnedBy(user) || isSubmitted(job, item.getCheckType()))
                .map(ItemResponse::from)
                .toList();
    }

    @Transactional
    public ItemResponse add(Long inspectorId, Long jobId, CreateItemRequest request, MultipartFile photo) {
        User inspector = users.require(inspectorId);
        Job job = jobService.load(jobId);
        JobAccess.requireAssignedInspector(inspector, job);
        requireOpen(job, request.checkType());

        InspectionItem item = new InspectionItem();
        item.setJob(job);
        item.setCheckType(request.checkType());
        item.setCondition(request.condition());
        item.setDescription(request.description().trim());
        item.setRemark(StringUtils.hasText(request.remark()) ? request.remark().trim() : null);

        String name = StringUtils.hasText(request.itemName()) ? request.itemName().trim() : null;
        if (request.checkType() == CheckType.FINAL && request.initialItemId() != null) {
            InspectionItem initial = items.findById(request.initialItemId())
                    .filter(i -> i.getJob().getId().equals(jobId) && i.getCheckType() == CheckType.INITIAL)
                    .orElseThrow(() -> ApiException.badRequest("The referenced initial item does not belong to this job"));
            if (items.existsByInitialItemId(initial.getId())) {
                throw ApiException.conflict("\"" + initial.getItemName() + "\" already has a final reading");
            }
            item.setInitialItem(initial);
            item.setItemName(name != null ? name : initial.getItemName());
        } else {
            if (request.initialItemId() != null) {
                throw ApiException.badRequest("Only final readings can reference an initial item");
            }
            if (name == null) {
                throw ApiException.badRequest("Item name is required");
            }
            item.setItemName(name);
        }

        if (photo != null && !photo.isEmpty()) {
            item.setPhotoUrl(storage.storeImage(photo, "items"));
        }
        return ItemResponse.from(items.save(item));
    }

    @Transactional
    public void delete(Long inspectorId, Long jobId, Long itemId) {
        User inspector = users.require(inspectorId);
        Job job = jobService.load(jobId);
        JobAccess.requireAssignedInspector(inspector, job);
        InspectionItem item = items.findById(itemId)
                .filter(i -> i.getJob().getId().equals(jobId))
                .orElseThrow(() -> ApiException.notFound("Inspection item"));
        requireOpen(job, item.getCheckType());
        items.delete(item);
    }

    @Transactional
    public JobResponse complete(Long inspectorId, Long jobId, CheckType checkType) {
        User inspector = users.require(inspectorId);
        Job job = jobService.load(jobId);
        JobAccess.requireAssignedInspector(inspector, job);
        requireOpen(job, checkType);

        if (checkType == CheckType.INITIAL) {
            if (items.countByJobIdAndCheckType(jobId, CheckType.INITIAL) == 0) {
                throw ApiException.conflict("Record at least one item before submitting the initial check");
            }
            job.completeInitialCheck();
            notifications.notify(job.getClient(), NotificationType.INITIAL_CHECK_SUBMITTED, "Your move-in report is ready",
                    inspector.getFullName() + " submitted the move-in check for " + job.getAddress()
                            + ". Review the recorded condition of each item now; it is the baseline for move-out.",
                    job.getId());
        } else {
            List<InspectionItem> all = items.findByJobIdOrderByIdAsc(jobId);
            List<String> missing = all.stream()
                    .filter(i -> i.getCheckType() == CheckType.INITIAL)
                    .filter(initial -> all.stream().noneMatch(f -> f.getInitialItem() != null
                            && f.getInitialItem().getId().equals(initial.getId())))
                    .map(InspectionItem::getItemName)
                    .toList();
            if (!missing.isEmpty()) {
                throw ApiException.conflict("Every initial item needs a final reading. Missing: " + String.join(", ", missing));
            }
            job.completeFinalCheck();
            notifications.notify(job.getClient(), NotificationType.REPORT_READY, "Your comparison report is ready",
                    "The move-out check for " + job.getAddress() + " is complete. View the comparison report, "
                            + "download it as a PDF, and rate your inspector.",
                    job.getId());
        }
        return jobMapper.toResponse(job, inspector);
    }

    private static void requireOpen(Job job, CheckType checkType) {
        JobStatus required = checkType == CheckType.INITIAL ? JobStatus.ACCEPTED : JobStatus.INITIAL_CHECK_DONE;
        if (job.getStatus() != required) {
            String message = switch (checkType) {
                case INITIAL -> job.getInitialCheckCompletedAt() != null
                        ? "The initial check has already been submitted"
                        : "The job must be accepted before the initial check";
                case FINAL -> job.getFinalCheckCompletedAt() != null
                        ? "The final check has already been submitted"
                        : "The initial check must be submitted before the final check";
            };
            throw ApiException.conflict(message);
        }
    }

    private static boolean isSubmitted(Job job, CheckType checkType) {
        return checkType == CheckType.INITIAL
                ? job.getInitialCheckCompletedAt() != null
                : job.getFinalCheckCompletedAt() != null;
    }
}
