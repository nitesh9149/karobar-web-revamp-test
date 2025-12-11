import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const BarcodeSwitch = ({
  title,
  checked,
  onCheckedChange,
}: {
  title: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => {
  return (
    <Label className="flex items-center gap-2 text-default-secondary">
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
      {title}
    </Label>
  );
};

export default BarcodeSwitch;
