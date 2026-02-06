"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Loader2, Upload, X, FileText, AlertCircle } from "lucide-react"
import type { Expense } from "@/hooks/useExpenses"

const expenseFormSchema = z.object({
  title: z.string().min(1, "제목을 입력해주세요").max(200),
  description: z.string().max(1000).optional(),
  amount: z.number().positive("금액은 0보다 커야 합니다"),
  categoryId: z.string().min(1, "예산항목을 선택해주세요"),
  isUrgent: z.boolean().optional(),
})

type ExpenseFormValues = z.infer<typeof expenseFormSchema>

interface ExpenseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: ExpenseFormValues) => Promise<void>
  expense?: Expense | null
  categories?: Array<{ id: string; name: string; code: string }>
}

export function ExpenseForm({
  open,
  onOpenChange,
  onSubmit,
  expense,
  categories = [],
}: ExpenseFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [attachments, setAttachments] = React.useState<File[]>([])
  const [isDragOver, setIsDragOver] = React.useState(false)

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      title: expense?.title ?? "",
      description: expense?.description ?? "",
      amount: expense?.amount ?? 0,
      categoryId: expense?.categoryId ?? "",
      isUrgent: expense?.isUrgent ?? false,
    },
  })

  React.useEffect(() => {
    if (open && expense) {
      form.reset({
        title: expense.title,
        description: expense.description ?? "",
        amount: expense.amount,
        categoryId: expense.categoryId,
        isUrgent: expense.isUrgent,
      })
    } else if (open && !expense) {
      form.reset({
        title: "",
        description: "",
        amount: 0,
        categoryId: "",
        isUrgent: false,
      })
      setAttachments([])
    }
  }, [open, expense, form])

  const handleSubmit = async (data: ExpenseFormValues) => {
    try {
      setIsSubmitting(true)
      await onSubmit(data)
      onOpenChange(false)
    } catch (error) {
      console.error("Form submission error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Format number with thousand separators
  const formatNumber = (value: string) => {
    const number = value.replace(/\D/g, "")
    return number.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  }

  // File upload handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setAttachments(prev => [...prev, ...files])
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    setAttachments(prev => [...prev, ...files])
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            {expense ? "지출 요청 수정" : "새 지출 요청"}
          </DialogTitle>
          <DialogDescription>
            지출 요청 정보를 입력해주세요. 모든 요청은 승인 후 처리됩니다.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    제목 *
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="예: 노트북 구매, 출장비 정산"
                      className="text-lg"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    설명
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="지출 요청에 대한 상세 설명을 입력하세요 (선택사항)"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Amount */}
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      금액 *
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">
                          ₩
                        </span>
                        <Input
                          placeholder="0"
                          value={formatNumber(String(field.value || ""))}
                          onChange={(e) => {
                            const numericValue = e.target.value.replace(/\D/g, "")
                            field.onChange(Number(numericValue) || 0)
                          }}
                          className="pl-8 font-mono text-right text-lg"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Category */}
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      예산항목 *
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="선택" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.length > 0 ? (
                          categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground">
                                  {cat.code}
                                </span>
                                <span>{cat.name}</span>
                              </div>
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="placeholder" disabled>
                            예산항목이 없습니다
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Urgent Toggle */}
            <FormField
              control={form.control}
              name="isUrgent"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-3">
                    <FormControl>
                      <button
                        type="button"
                        onClick={() => field.onChange(!field.value)}
                        className={`
                          flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all
                          ${field.value
                            ? "border-rose-500 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400"
                            : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                          }
                        `}
                      >
                        <AlertCircle className={`size-4 ${field.value ? "text-rose-500" : "text-muted-foreground"}`} />
                        <span className="font-medium text-sm">
                          긴급 요청
                        </span>
                      </button>
                    </FormControl>
                  </div>
                  <FormDescription className="text-xs">
                    긴급 요청은 우선적으로 검토됩니다
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File Upload Area */}
            <div className="space-y-3">
              <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                첨부파일
              </FormLabel>

              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`
                  relative border-2 border-dashed rounded-lg p-8 text-center transition-all
                  ${isDragOver
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-950/20"
                    : "border-slate-200 dark:border-slate-700 hover:border-violet-300"
                  }
                `}
              >
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="size-8 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-1">
                  클릭하거나 파일을 드래그하여 업로드
                </p>
                <p className="text-xs text-muted-foreground">
                  영수증, 견적서 등의 파일을 첨부할 수 있습니다
                </p>
              </div>

              {/* Attachment list */}
              {attachments.length > 0 && (
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="size-4 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                        className="flex-shrink-0"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 transition-all"
              >
                {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                {expense ? "수정" : "요청"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
