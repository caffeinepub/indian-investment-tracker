import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { MoreVertical, Edit, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import {
  useGetInvestments,
  useDeleteInvestment,
} from "../../hooks/useQueries";
import {
  formatIndianCurrency,
  formatDate,
  INVESTMENT_CATEGORY_LABELS,
  calculateProfitLossPercentage,
} from "../../utils/helpers";
import { InvestmentDialog } from "./InvestmentDialog";
import type { Investment } from "../../backend";

export function InvestmentList() {
  const { data: investments, isLoading } = useGetInvestments();
  const deleteInvestment = useDeleteInvestment();

  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(
    null
  );
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleEdit = (investment: Investment) => {
    setEditingInvestment(investment);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await deleteInvestment.mutateAsync(deletingId);
      toast.success("Investment deleted successfully");
      setDeletingId(null);
    } catch (error) {
      toast.error("Failed to delete investment");
      console.error(error);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading investments...</div>;
  }

  if (!investments || investments.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">
            No investments added yet. Click "Add Investment" to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <h2 className="text-xl font-serif font-bold">All Investments</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {investments.map((investment) => {
            const profitLoss =
              investment.currentValue - investment.investedAmount;
            const profitLossPercent = calculateProfitLossPercentage(
              investment.investedAmount,
              investment.currentValue
            );
            const isProfit = profitLoss >= BigInt(0);

            return (
              <Card key={investment.id.toString()}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">
                        {investment.name}
                      </CardTitle>
                      <Badge variant="secondary" className="mt-2">
                        {INVESTMENT_CATEGORY_LABELS[investment.category]}
                      </Badge>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleEdit(investment)}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeletingId(investment.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Invested Amount
                    </p>
                    <p className="text-sm font-mono">
                      {formatIndianCurrency(investment.investedAmount)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Current Value
                    </p>
                    <p className="text-sm font-mono">
                      {formatIndianCurrency(investment.currentValue)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Profit / Loss
                    </p>
                    <div className="flex items-center gap-2">
                      {isProfit ? (
                        <TrendingUp className="h-4 w-4 text-success" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-destructive" />
                      )}
                      <p
                        className={`text-sm font-mono ${
                          isProfit ? "text-success" : "text-destructive"
                        }`}
                      >
                        {formatIndianCurrency(profitLoss)} ({isProfit ? "+" : ""}
                        {profitLossPercent.toFixed(2)}%)
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Purchased on {formatDate(investment.purchaseDate)}
                    </p>
                  </div>

                  {investment.notes && (
                    <div className="pt-2">
                      <p className="text-xs text-muted-foreground">
                        {investment.notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <InvestmentDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingInvestment(null);
        }}
        investment={editingInvestment || undefined}
      />

      <AlertDialog
        open={deletingId !== null}
        onOpenChange={(open) => !open && setDeletingId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this investment. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
