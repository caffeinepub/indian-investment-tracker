import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, FolderOpen } from "lucide-react";
import {
  useGetInvestments,
} from "../../hooks/useQueries";
import {
  formatIndianCurrency,
  INVESTMENT_CATEGORY_LABELS,
} from "../../utils/helpers";
import { InvestmentCategory } from "../../backend";
import { Skeleton } from "@/components/ui/skeleton";
import { InvestmentDialog } from "../investment/InvestmentDialog";
import { InvestmentList } from "../investment/InvestmentList";

export function InvestmentCategoriesPage() {
  const { data: investments, isLoading } = useGetInvestments();
  const [selectedCategory, setSelectedCategory] =
    useState<InvestmentCategory | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  if (isLoading) {
    return <CategoriesSkeleton />;
  }

  const categoryStats = Object.keys(INVESTMENT_CATEGORY_LABELS).map(
    (category) => {
      const categoryInvestments = investments?.filter(
        (inv) => inv.category === category
      );
      const totalValue =
        categoryInvestments?.reduce(
          (sum, inv) => sum + inv.currentValue,
          BigInt(0)
        ) || BigInt(0);
      return {
        category: category as InvestmentCategory,
        count: categoryInvestments?.length || 0,
        totalValue,
      };
    }
  );

  const handleAddInvestment = (category: InvestmentCategory) => {
    setSelectedCategory(category);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">
            Investment Categories
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all your investments by category
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Investment
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categoryStats.map((stat) => (
          <Card
            key={stat.category}
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => handleAddInvestment(stat.category)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FolderOpen className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="secondary">{stat.count}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-base mb-1">
                {INVESTMENT_CATEGORY_LABELS[stat.category]}
              </CardTitle>
              <p className="text-sm font-mono text-muted-foreground">
                {formatIndianCurrency(stat.totalValue)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <InvestmentList />

      <InvestmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        defaultCategory={selectedCategory || undefined}
      />
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 mt-2" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-12 w-12 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
