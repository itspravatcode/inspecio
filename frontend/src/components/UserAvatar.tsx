import { Avatar } from "antd";
import { fileUrl } from "../api/http";
import { initials } from "../lib/format";
import { BRAND } from "../theme/ThemeProvider";

export function UserAvatar({ name, photoUrl, size = 40 }: { name: string; photoUrl?: string | null; size?: number }) {
  return (
    <Avatar size={size} src={fileUrl(photoUrl)} style={{ background: BRAND, flexShrink: 0 }}>
      {initials(name)}
    </Avatar>
  );
}
