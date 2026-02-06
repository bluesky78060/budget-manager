import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CashbookPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">출납부</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">출납관리 페이지 컨텐츠</p>
        </CardContent>
      </Card>
    </div>
  );
}
