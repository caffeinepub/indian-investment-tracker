import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  useCreateInvestment,
  useUpdateInvestment,
} from "../../hooks/useQueries";
import {
  INVESTMENT_CATEGORY_LABELS,
  rupeesToPaisa,
  paisaToRupees,
  dateToTimestamp,
} from "../../utils/helpers";
import { InvestmentCategory } from "../../backend";
import type { Investment } from "../../backend";

interface InvestmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investment?: Investment;
  defaultCategory?: InvestmentCategory;
}

export function InvestmentDialog({
  open,
  onOpenChange,
  investment,
  defaultCategory,
}: InvestmentDialogProps) {
  const createInvestment = useCreateInvestment();
  const updateInvestment = useUpdateInvestment();

  const [formData, setFormData] = useState({
    name: "",
    category: defaultCategory || InvestmentCategory.ppf,
    investedAmount: "",
    currentValue: "",
    purchaseDate: "",
    notes: "",
  });

  useEffect(() => {
    if (investment) {
      setFormData({
        name: investment.name,
        category: investment.category,
        investedAmount: paisaToRupees(investment.investedAmount).toString(),
        currentValue: paisaToRupees(investment.currentValue).toString(),
        purchaseDate: new Date(Number(investment.purchaseDate))
          .toISOString()
          .split("T")[0],
        notes: investment.notes,
      });
    } else if (defaultCategory) {
      setFormData((prev) => ({ ...prev, category: defaultCategory }));
    }
  }, [investment, defaultCategory]);

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("Investment name is required");
      return;
    }

    if (!formData.investedAmount || !formData.currentValue) {
      toast.error("Please enter invested amount and current value");
      return;
    }

    if (!formData.purchaseDate) {
      toast.error("Please select purchase date");
      return;
    }

    const data = {
      name: formData.name.trim(),
      category: formData.category,
      investedAmount: rupeesToPaisa(parseFloat(formData.investedAmount)),
      currentValue: rupeesToPaisa(parseFloat(formData.currentValue)),
      purchaseDate: dateToTimestamp(formData.purchaseDate),
      notes: formData.notes.trim(),
    };

    try {
      if (investment) {
        await updateInvestment.mutateAsync({ id: investment.id, data });
        toast.success("Investment updated successfully!");
      } else {
        await createInvestment.mutateAsync(data);
        toast.success("Investment added successfully!");
      }
      onOpenChange(false);
      setFormData({
        name: "",
        category: InvestmentCategory.ppf,
        investedAmount: "",
        currentValue: "",
        purchaseDate: "",
        notes: "",
      });
    } catch (error) {
      toast.error("Failed to save investment");
      console.error(error);
    }
  };

  const isPending = createInvestment.isPending || updateInvestment.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {investment ? "Edit Investment" : "Add New Investment"}
          </DialogTitle>
          <DialogDescription>
            {investment
              ? "Update your investment details"
              : "Add a new investment to track"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Investment Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="e.g., HDFC PPF Account"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  category: value as InvestmentCategory,
                })
              }
            >
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {Object.entries(INVESTMENT_CATEGORY_LABELS).map(
                  ([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invested">Invested Amount (₹)</Label>
              <Input
                id="invested"
                type="number"
                step="0.01"
                placeholder="10000.00"
                value={formData.investedAmount}
                onChange={(e) =>
                  setFormData({ ...formData, investedAmount: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="current">Current Value (₹)</Label>
              <Input
                id="current"
                type="number"
                step="0.01"
                placeholder="12000.00"
                value={formData.currentValue}
                onChange={(e) =>
                  setFormData({ ...formData, currentValue: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Purchase Date</Label>
            <Input
              id="date"
              type="date"
              max={new Date().toISOString().split("T")[0]}
              value={formData.purchaseDate}
              onChange={(e) =>
                setFormData({ ...formData, purchaseDate: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes about this investment"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={3}
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending
                ? "Saving..."
                : investment
                  ? "Update"
                  : "Add Investment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
