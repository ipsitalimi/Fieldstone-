import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onConfirm,
  destructive = true,
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[calc(100%-1.5rem)] rounded-sm border-border bg-[hsl(var(--ivory))] sm:w-full">
        <AlertDialogHeader>
          <AlertDialogTitle className="serif text-[21px] font-normal">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-[12.5px] leading-relaxed text-muted-foreground">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-9 rounded-sm text-[12.5px]">{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={cn(
              "h-9 rounded-sm text-[12.5px]",
              destructive ? "bg-[#8C4335] text-white hover:bg-[#7A3A2D]" : "bg-[hsl(var(--forest))] text-[hsl(var(--ivory))]"
            )}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmDialog;