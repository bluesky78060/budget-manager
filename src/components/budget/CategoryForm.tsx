"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { BudgetCategory } from "@/hooks/useBudgetCategories"

const categoryFormSchema = z.object({
  name: z.string().min(1, "카테고리명을 입력하세요").max(100),
  code: z.string().min(1, "코드를 입력하세요").max(50),
  parentId: z.string().nullable(),
})

type CategoryFormValues = z.infer<typeof categoryFormSchema>

interface CategoryFormProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: CategoryFormValues) => Promise<void>
  categories: BudgetCategory[]
  initialData?: {
    id: string
    name: string
    code: string
    parentId: string | null
  }
  mode: "create" | "update"
}

export function CategoryForm({
  open,
  onClose,
  onSubmit,
  categories,
  initialData,
  mode,
}: CategoryFormProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      code: "",
      parentId: null,
    },
  })

  useEffect(() => {
    if (initialData && mode === "update") {
      form.reset({
        name: initialData.name,
        code: initialData.code,
        parentId: initialData.parentId,
      })
    } else if (mode === "create") {
      form.reset({
        name: "",
        code: "",
        parentId: null,
      })
    }
  }, [initialData, mode, form])

  const handleSubmit = async (values: CategoryFormValues) => {
    try {
      await onSubmit(values)
      form.reset()
      onClose()
    } catch (error) {
      console.error("Form submission error:", error)
    }
  }

  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] border-2 border-black dark:border-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black tracking-tight">
            {mode === "create" ? "새 카테고리" : "카테고리 수정"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-bold uppercase tracking-wide">
                    카테고리명
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="예: 인건비"
                      className="border-2 border-black dark:border-white font-semibold focus-visible:ring-4 focus-visible:ring-black/20 dark:focus-visible:ring-white/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-bold uppercase tracking-wide">
                    코드
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="예: 1000"
                      className="border-2 border-black dark:border-white font-semibold font-mono focus-visible:ring-4 focus-visible:ring-black/20 dark:focus-visible:ring-white/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-bold uppercase tracking-wide">
                    상위 카테고리
                  </FormLabel>
                  <Select
                    value={field.value ?? "none"}
                    onValueChange={(value) =>
                      field.onChange(value === "none" ? null : value)
                    }
                  >
                    <FormControl>
                      <SelectTrigger className="border-2 border-black dark:border-white font-semibold focus-visible:ring-4 focus-visible:ring-black/20 dark:focus-visible:ring-white/20">
                        <SelectValue placeholder="없음" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="border-2 border-black dark:border-white">
                      <SelectItem
                        value="none"
                        className="font-semibold cursor-pointer"
                      >
                        없음 (최상위)
                      </SelectItem>
                      {categories
                        .filter((cat) => cat.id !== initialData?.id)
                        .map((category) => (
                          <SelectItem
                            key={category.id}
                            value={category.id}
                            className="font-semibold cursor-pointer"
                          >
                            {category.name} ({category.code})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="border-2 border-black dark:border-white font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="bg-black text-white dark:bg-white dark:text-black font-bold border-2 border-black dark:border-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.3)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.3)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              >
                {form.formState.isSubmitting
                  ? "저장 중..."
                  : mode === "create"
                    ? "생성"
                    : "수정"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
