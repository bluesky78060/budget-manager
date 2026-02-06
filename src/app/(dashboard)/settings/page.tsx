'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Users,
  Shield,
  Settings as SettingsIcon,
  Database,
  Tag,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  FolderTree,
} from 'lucide-react';
import type { Role } from '@prisma/client';

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
  parent: {
    id: string;
    name: string;
    code: string;
  } | null;
  children: {
    id: string;
    name: string;
    code: string;
  }[];
  _count: {
    budgets: number;
    expenses: number;
  };
  createdAt: string;
  updatedAt: string;
}

export default function SettingsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const router = useRouter();

  // Category form state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    code: '',
    parentId: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch current user
        const sessionResponse = await fetch('/api/auth/session');
        if (!sessionResponse.ok) {
          router.push('/login');
          return;
        }
        const sessionData = await sessionResponse.json();

        // Check if user is admin
        if (sessionData.user.role !== 'ADMIN') {
          toast.error('관리자만 접근할 수 있습니다');
          router.push('/');
          return;
        }

        setCurrentUser(sessionData.user);

        // Fetch all users
        const usersResponse = await fetch('/api/users');
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData.data || []);
        }

        // Fetch categories
        await fetchCategories();
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast.error('데이터를 불러오는데 실패했습니다');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const fetchCategories = async () => {
    setCategoryLoading(true);
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    try {
      const response = await fetch(`/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      if (!response.ok) {
        throw new Error('Failed to update role');
      }

      setUsers(
        users.map((user) =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );

      toast.success('역할이 변경되었습니다');
    } catch {
      toast.error('역할 변경에 실패했습니다');
    }
  };

  const handleAddCategory = async () => {
    if (!categoryForm.name || !categoryForm.code) {
      toast.error('이름과 코드를 입력해주세요');
      return;
    }

    setFormSubmitting(true);
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: categoryForm.name,
          code: categoryForm.code.toUpperCase(),
          parentId: categoryForm.parentId || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '카테고리 생성에 실패했습니다');
      }

      toast.success('카테고리가 추가되었습니다');
      setIsAddDialogOpen(false);
      setCategoryForm({ name: '', code: '', parentId: '' });
      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : '카테고리 생성에 실패했습니다'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleEditCategory = async () => {
    if (!editingCategory || !categoryForm.name || !categoryForm.code) {
      toast.error('이름과 코드를 입력해주세요');
      return;
    }

    setFormSubmitting(true);
    try {
      const response = await fetch(`/api/categories/${editingCategory.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: categoryForm.name,
          code: categoryForm.code.toUpperCase(),
          parentId: categoryForm.parentId || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '카테고리 수정에 실패했습니다');
      }

      toast.success('카테고리가 수정되었습니다');
      setIsEditDialogOpen(false);
      setEditingCategory(null);
      setCategoryForm({ name: '', code: '', parentId: '' });
      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : '카테고리 수정에 실패했습니다'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '카테고리 삭제에 실패했습니다');
      }

      toast.success('카테고리가 삭제되었습니다');
      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : '카테고리 삭제에 실패했습니다'
      );
    }
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      code: category.code,
      parentId: category.parentId || '',
    });
    setIsEditDialogOpen(true);
  };

  const getRoleBadgeVariant = (
    role: Role
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const variants: Record<
      Role,
      'default' | 'secondary' | 'destructive' | 'outline'
    > = {
      ADMIN: 'destructive',
      ACCOUNTANT: 'default',
      LEADER: 'secondary',
      MEMBER: 'outline',
      VIEWER: 'outline',
    };
    return variants[role] || 'outline';
  };

  const getRoleDisplay = (role: Role) => {
    const roleNames: Record<Role, string> = {
      ADMIN: '관리자',
      ACCOUNTANT: '회계',
      LEADER: '리더',
      MEMBER: '멤버',
      VIEWER: '조회',
    };
    return roleNames[role];
  };

  // Get parent categories (categories without parent)
  const parentCategories = categories.filter((c) => !c.parentId);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">설정</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">시스템 설정 및 사용자 관리</p>
      </div>

      <Tabs defaultValue="categories" className="space-y-4">
        <TabsList>
          <TabsTrigger value="categories" className="gap-2">
            <Tag className="h-4 w-4" />
            예산 항목
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" />
            사용자 관리
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2">
            <Shield className="h-4 w-4" />
            권한 설정
          </TabsTrigger>
          <TabsTrigger value="system" className="gap-2">
            <SettingsIcon className="h-4 w-4" />
            시스템 설정
          </TabsTrigger>
        </TabsList>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>예산 항목 관리</CardTitle>
                <CardDescription>
                  예산 및 지출에 사용되는 카테고리를 관리합니다
                </CardDescription>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    항목 추가
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>새 예산 항목 추가</DialogTitle>
                    <DialogDescription>
                      예산과 지출에서 사용할 새 카테고리를 추가합니다
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">항목명</Label>
                      <Input
                        id="name"
                        value={categoryForm.name}
                        onChange={(e) =>
                          setCategoryForm({
                            ...categoryForm,
                            name: e.target.value,
                          })
                        }
                        placeholder="예: 사무용품"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="code">코드</Label>
                      <Input
                        id="code"
                        value={categoryForm.code}
                        onChange={(e) =>
                          setCategoryForm({
                            ...categoryForm,
                            code: e.target.value.toUpperCase(),
                          })
                        }
                        placeholder="예: OFFICE"
                      />
                      <p className="text-xs text-muted-foreground">
                        고유한 영문 코드 (자동으로 대문자로 변환)
                      </p>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="parent">상위 항목 (선택)</Label>
                      <Select
                        value={categoryForm.parentId}
                        onValueChange={(value) =>
                          setCategoryForm({
                            ...categoryForm,
                            parentId: value === 'none' ? '' : value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="상위 항목 선택 (선택사항)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">없음 (최상위)</SelectItem>
                          {parentCategories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name} ({cat.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      취소
                    </Button>
                    <Button
                      onClick={handleAddCategory}
                      disabled={formSubmitting}
                    >
                      {formSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      추가
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {categoryLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : categories.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <div className="size-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                    <FolderTree className="size-8 text-slate-400" />
                  </div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">등록된 예산 항목이 없습니다</p>
                  <p className="text-sm text-slate-500">위의 버튼을 눌러 항목을 추가하세요</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>항목명</TableHead>
                      <TableHead>코드</TableHead>
                      <TableHead>상위 항목</TableHead>
                      <TableHead>사용 현황</TableHead>
                      <TableHead className="text-right">관리</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">
                          {category.parentId && (
                            <span className="text-muted-foreground mr-2">
                              └
                            </span>
                          )}
                          {category.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{category.code}</Badge>
                        </TableCell>
                        <TableCell>
                          {category.parent ? (
                            <span className="text-sm text-muted-foreground">
                              {category.parent.name}
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              -
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2 text-sm">
                            <span>예산 {category._count.budgets}건</span>
                            <span className="text-muted-foreground">|</span>
                            <span>지출 {category._count.expenses}건</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(category)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    카테고리 삭제
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    &quot;{category.name}&quot; 카테고리를
                                    삭제하시겠습니까?
                                    {(category._count.budgets > 0 ||
                                      category._count.expenses > 0) && (
                                      <span className="block mt-2 text-destructive">
                                        이 카테고리는 예산{' '}
                                        {category._count.budgets}건, 지출{' '}
                                        {category._count.expenses}건에서 사용
                                        중입니다.
                                      </span>
                                    )}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>취소</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDeleteCategory(category)
                                    }
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    삭제
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>예산 항목 수정</DialogTitle>
              <DialogDescription>카테고리 정보를 수정합니다</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">항목명</Label>
                <Input
                  id="edit-name"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, name: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-code">코드</Label>
                <Input
                  id="edit-code"
                  value={categoryForm.code}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-parent">상위 항목</Label>
                <Select
                  value={categoryForm.parentId || 'none'}
                  onValueChange={(value) =>
                    setCategoryForm({
                      ...categoryForm,
                      parentId: value === 'none' ? '' : value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">없음 (최상위)</SelectItem>
                    {parentCategories
                      .filter((cat) => cat.id !== editingCategory?.id)
                      .map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name} ({cat.code})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                취소
              </Button>
              <Button onClick={handleEditCategory} disabled={formSubmitting}>
                {formSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                저장
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <TabsContent value="users" className="space-y-4">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle>사용자 목록</CardTitle>
              <CardDescription>
                모든 사용자의 역할을 관리할 수 있습니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>이름</TableHead>
                    <TableHead>이메일</TableHead>
                    <TableHead>역할</TableHead>
                    <TableHead>가입일</TableHead>
                    <TableHead>관리</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role)}>
                          {getRoleDisplay(user.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(user.createdAt).toLocaleDateString('ko-KR')}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={user.role}
                          onValueChange={(value) =>
                            handleRoleChange(user.id, value as Role)
                          }
                          disabled={user.id === currentUser?.id}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ADMIN">관리자</SelectItem>
                            <SelectItem value="ACCOUNTANT">회계</SelectItem>
                            <SelectItem value="LEADER">리더</SelectItem>
                            <SelectItem value="MEMBER">멤버</SelectItem>
                            <SelectItem value="VIEWER">조회</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="space-y-4">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle>역할별 권한</CardTitle>
              <CardDescription>
                각 역할이 가진 권한을 확인할 수 있습니다
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Badge variant="destructive">관리자</Badge>
                </h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>모든 기능 사용 가능</li>
                  <li>사용자 관리 및 역할 변경</li>
                  <li>시스템 설정 변경</li>
                  <li>예산 및 지출 승인</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Badge variant="default">회계</Badge>
                </h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>예산 생성 및 관리</li>
                  <li>지출 승인 및 관리</li>
                  <li>출납 장부 관리</li>
                  <li>전체 보고서 조회</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Badge variant="secondary">리더</Badge>
                </h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>팀 지출 승인</li>
                  <li>예산 조회</li>
                  <li>팀 보고서 조회</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Badge variant="outline">멤버</Badge>
                </h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>지출 요청 생성</li>
                  <li>본인 지출 내역 조회</li>
                  <li>예산 조회</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Badge variant="outline">조회</Badge>
                </h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>예산, 지출, 보고서 조회만 가능</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle>시스템 정보</CardTitle>
              <CardDescription>현재 시스템 상태 및 설정 정보</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <div className="text-sm font-medium">총 사용자 수</div>
                  <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">{users.length}명</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">예산 항목 수</div>
                  <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">{categories.length}개</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">시스템 버전</div>
                  <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">v1.0.0</div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  데이터베이스 관리
                </h3>
                <div className="space-y-2">
                  <Button variant="outline" disabled>
                    데이터 백업
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    정기 백업은 매일 자정에 자동으로 실행됩니다
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
