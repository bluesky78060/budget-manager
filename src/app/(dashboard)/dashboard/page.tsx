import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Wallet,
  Receipt,
  PiggyBank,
} from 'lucide-react';

export default function DashboardPage() {
  const stats = [
    {
      title: '총 예산',
      value: '₩125,000,000',
      change: '+12.5%',
      trend: 'up',
      icon: Wallet,
    },
    {
      title: '총 지출',
      value: '₩87,340,000',
      change: '+8.2%',
      trend: 'up',
      icon: Receipt,
    },
    {
      title: '잔액',
      value: '₩37,660,000',
      change: '+24.1%',
      trend: 'up',
      icon: PiggyBank,
    },
    {
      title: '예산 사용률',
      value: '69.9%',
      change: '-3.2%',
      trend: 'down',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon =
            stat.trend === 'up' ? ArrowUpRight : ArrowDownRight;

          return (
            <Card
              key={stat.title}
              className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-slate-500">
                  {stat.title}
                </CardTitle>
                <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
                  <Icon className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div className="space-y-1">
                    <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {stat.value}
                    </div>
                    <Badge
                      variant="outline"
                      className={`gap-1 text-xs border-0 ${
                        stat.trend === 'up'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                      }`}
                    >
                      <TrendIcon className="h-3 w-3" />
                      {stat.change}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-medium">최근 활동</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-lg border border-slate-200 dark:border-slate-700 p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                  <Receipt className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">새로운 지출 기록</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    마케팅 부서 - 광고비
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">₩{(i * 123456).toLocaleString()}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{i}시간 전</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
