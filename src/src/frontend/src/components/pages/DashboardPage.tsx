import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import {
  useGetAnalytics,
  useGetInvestments,
  useGetUserProfile,
} from "../../hooks/useQueries";
import {
  formatIndianCurrency,
  INVESTMENT_CATEGORY_LABELS,
  calculateProfitLossPercentage,
  paisaToRupees,
} from "../../utils/helpers";
import { Skeleton } from "@/components/ui/skeleton";
import { InvestmentCategory } from "../../backend";

export function DashboardPage() {
  const { data: analytics, isLoading: analyticsLoading } = useGetAnalytics();
  const { data: investments, isLoading: investmentsLoading } =
    useGetInvestments();
  const { data: profile } = useGetUserProfile();

  if (analyticsLoading || investmentsLoading) {
    return <DashboardSkeleton />;
  }

  const totalInvested = analytics?.totalInvested || BigInt(0);
  const totalCurrent = analytics?.totalCurrentValue || BigInt(0);
  const profitLoss = analytics?.totalProfitLoss || BigInt(0);
  const profitLossPercent = calculateProfitLossPercentage(
    totalInvested,
    totalCurrent
  );

  const isProfit = profitLoss >= BigInt(0);

  // Calculate category breakdown
  const categoryBreakdown = investments?.reduce((acc, inv) => {
    const category = inv.category;
    if (!acc[category]) {
      acc[category] = BigInt(0);
    }
    acc[category] += inv.currentValue;
    return acc;
  }, {} as Record<InvestmentCategory, bigint>);

  const categoryData = Object.entries(categoryBreakdown || {})
    .map(([category, value]) => ({
      category: category as InvestmentCategory,
      value: Number(value),
      percentage:
        totalCurrent > BigInt(0)
          ? (Number(value) / Number(totalCurrent)) * 100
          : 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const colors = [
    "oklch(var(--chart-1))",
    "oklch(var(--chart-2))",
    "oklch(var(--chart-3))",
    "oklch(var(--chart-4))",
    "oklch(var(--chart-5))",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Welcome back, {profile?.name?.split(" ")[0] || "Investor"}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's an overview of your investment portfolio
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Invested
            </CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatIndianCurrency(totalInvested)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {investments?.length || 0} investments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Current Value
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatIndianCurrency(totalCurrent)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Portfolio value today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Profit / Loss
            </CardTitle>
            {isProfit ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                isProfit ? "text-success" : "text-destructive"
              }`}
            >
              {formatIndianCurrency(profitLoss)}
            </div>
            <p
              className={`text-xs mt-1 ${
                isProfit ? "text-success" : "text-destructive"
              }`}
            >
              {isProfit ? "+" : ""}
              {profitLossPercent.toFixed(2)}% overall
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>
              Top 5 investment categories by value
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {categoryData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No investments yet</p>
                <p className="text-sm mt-1">
                  Add your first investment to see the breakdown
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {categoryData.map((item, index) => (
                    <div key={item.category} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: colors[index] }}
                          />
                          <span className="font-medium">
                            {INVESTMENT_CATEGORY_LABELS[item.category]}
                          </span>
                        </div>
                        <span className="text-muted-foreground">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={item.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-secondary" />
              <CardTitle>AI Insights</CardTitle>
            </div>
            <CardDescription>
              Personalized recommendations for your portfolio
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <Badge
                  variant="outline"
                  className={
                    profile?.riskAppetite === "low"
                      ? "bg-success/10 text-success border-success/20"
                      : profile?.riskAppetite === "medium"
                        ? "bg-warning/10 text-warning border-warning/20"
                        : "bg-destructive/10 text-destructive border-destructive/20"
                  }
                >
                  {profile?.riskAppetite?.toUpperCase() || "MEDIUM"} RISK
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Your portfolio matches your risk appetite profile
              </p>
            </div>

            <div className="space-y-2 p-3 bg-muted rounded-lg">
              <h4 className="font-medium text-sm">
                💡 Diversification Tip
              </h4>
              <p className="text-sm text-muted-foreground">
                {categoryData.length < 3
                  ? "Consider diversifying across more asset classes to reduce risk and potentially increase returns."
                  : "Good job! Your portfolio is well-diversified across multiple categories."}
              </p>
            </div>

            {profitLoss < BigInt(0) && (
              <div className="space-y-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <h4 className="font-medium text-sm text-destructive">
                  ⚠️ Portfolio Alert
                </h4>
                <p className="text-sm text-muted-foreground">
                  Your portfolio is currently in loss. Consider reviewing
                  underperforming assets and rebalancing.
                </p>
              </div>
            )}

            {!profile?.kycCompleted && (
              <div className="space-y-2 p-3 bg-warning/10 border border-warning/20 rounded-lg">
                <h4 className="font-medium text-sm text-warning">
                  🔐 Complete KYC
                </h4>
                <p className="text-sm text-muted-foreground">
                  Verify your Aadhaar and PAN to unlock advanced features and
                  automatic investment tracking.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 mt-2" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-3 w-24 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
