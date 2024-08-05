import Avatar from "@/components/avatar";
import { AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Page } from "@/components/ui/page";

export default function DemoPage() {
  return (
    <Page>
      <Avatar>
        <AvatarImage src="" alt="Avatar of Aayush Karki" />
        <AvatarFallback>Aayush Karki</AvatarFallback>
      </Avatar>
    </Page>
  );
}
