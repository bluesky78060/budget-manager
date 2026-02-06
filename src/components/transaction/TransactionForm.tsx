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
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Loader2, Upload, X, FileText, CalendarIcon, TrendingUp, TrendingDown } from "lucide-react"
import { format } from "date-fns"
import { ko } from "date-fns/locale"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/hooks/useTransactions"

const transactionFormSchema = z.object({
  date: z.date({
    message: "날짜를 선택해주세요",
  }),
  type: z.enum(["INCOME", "EXPENSE"], {
    message: "거래 유형을 선택해주세요",
  }),
  amount: z.number().positive("금액은 0보다 커야 합니다"),
  description: z.string().min(1, "설명을 입력해주세요").max(500),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"], {
    message: "결제 방법을 선택해주세요",
  }),
  expenseId: z.string().optional(),
})

type TransactionFormValues = z.infer<typeof transactionFormSchema>

interface TransactionFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: TransactionFormValues) => Promise<void>
  transaction?: Transaction | null
  approvedExpenses?: Array<{ id: string; title: string; amount: number }>
}

export function TransactionForm({
  open,
  onOpenChange,
  onSubmit,
  transaction,
  approvedExpenses = [],
}: TransactionFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [attachments, setAttachments] = React.useState<File[]>([])
  const [isDragOver, setIsDragOver] = React.useState(false)

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      date: transaction?.date ? new Date(transaction.date) : new Date(),
      type: transaction?.type ?? "EXPENSE",
      amount: transaction?.amount ?? 0,
      description: transaction?.description ?? "",
      paymentMethod: transaction?.paymentMethod ?? "TRANSFER",
      expenseId: transaction?.expenseId ?? undefined,
    },
  })

  const selectedType = form.watch("type")

  React.useEffect(() => {
    if (open && transaction) {
      form.reset({
        date: new Date(transaction.date),
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        paymentMethod: transaction.paymentMethod,
        expenseId: transaction.expenseId || undefined,
      })
    } else if (open && !transaction) {
      form.reset({
        date: new Date(),
        type: "EXPENSE",
        amount: 0,
        description: "",
        paymentMethod: "TRANSFER",
        expenseId: undefined,
      })
      setAttachments([])
    }
  }, [open, transaction, form])

  const handleSubmit = async (data: TransactionFormValues) => {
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
    setAttachments((prev) => [...prev, ...files])
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    setAttachments((prev) => [...prev, ...files])
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto border-4 border-slate-900 dark:border-slate-100">
        <DialogHeader>
          <DialogTitle className="font-mono text-2xl uppercase tracking-wider">
            {transaction ? "출납 기록 수정" : "새 출납 기록"}
          </DialogTitle>
          <DialogDescription className="font-mono">
            출납 정보를 입력해주세요. 잔액이 자동으로 계산됩니다.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {/* Date */}
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-widest">
                      날짜 *
                    </FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-mono border-2",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {field.value ? (
                              format(field.value, "yyyy년 MM월 dd일", { locale: ko })
                            ) : (
                              <span>날짜 선택</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Type */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-widest">
                      유형 *
                    </FormLabel>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => field.onChange("INCOME")}
                        className={cn(
                          "font-mono border-2 h-auto py-3 transition-all",
                          field.value === "INCOME"
                            ? "border-blue-600 bg-blue-600 text-white shadow-[2px_2px_0px_0px_rgba(37,99,235,1)]"
                            : "border-slate-300 dark:border-slate-700"
                        )}
                      >
                        <TrendingUp className="size-4 mr-2" />
                        수입
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => field.onChange("EXPENSE")}
                        className={cn(
                          "font-mono border-2 h-auto py-3 transition-all",
                          field.value === "EXPENSE"
                            ? "border-red-600 bg-red-600 text-white shadow-[2px_2px_0px_0px_rgba(220,38,38,1)]"
                            : "border-slate-300 dark:border-slate-700"
                        )}
                      >
                        <TrendingDown className="size-4 mr-2" />
                        지출
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-widest">
                    금액 *
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-lg">
                        ₩
                      </span>
                      <Input
                        placeholder="0"
                        value={formatNumber(String(field.value || ""))}
                        onChange={(e) => {
                          const numericValue = e.target.value.replace(/\D/g, "")
                          field.onChange(Number(numericValue) || 0)
                        }}
                        className="pl-10 font-mono text-right text-2xl font-bold border-2 border-slate-900 dark:border-slate-100 h-14"
                      />
                    </div>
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
                  <FormLabel className="font-mono text-xs uppercase tracking-widest">
                    설명 *
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="거래 내역을 입력하세요"
                      className="resize-none font-mono border-2"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Payment Method */}
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-widest">
                    결제 방법 *
                  </FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="font-mono border-2">
                        <SelectValue placeholder="선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="CASH" className="font-mono">
                        현금
                      </SelectItem>
                      <SelectItem value="CARD" className="font-mono">
                        카드
                      </SelectItem>
                      <SelectItem value="TRANSFER" className="font-mono">
                        이체
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Expense Connection (only for EXPENSE type) */}
            {selectedType === "EXPENSE" && approvedExpenses.length > 0 && (
              <FormField
                control={form.control}
                name="expenseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-widest">
                      지출 연결 (선택)
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="font-mono border-2">
                          <SelectValue placeholder="승인된 지출 선택" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none" className="font-mono">
                          연결 안 함
                        </SelectItem>
                        {approvedExpenses.map((expense) => (
                          <SelectItem
                            key={expense.id}
                            value={expense.id}
                            className="font-mono"
                          >
                            {expense.title} - ₩{formatNumber(String(expense.amount))}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-xs font-mono">
                      승인된 지출 요청과 연결할 수 있습니다
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* File Upload Area */}
            <div className="space-y-3">
              <FormLabel className="font-mono text-xs uppercase tracking-widest">
                첨부파일
              </FormLabel>

              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={cn(
                  "relative border-4 border-dashed rounded p-8 text-center transition-all",
                  isDragOver
                    ? "border-slate-900 dark:border-slate-100 bg-slate-100 dark:bg-slate-800"
                    : "border-slate-300 dark:border-slate-700 hover:border-slate-400"
                )}
              >
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="size-8 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-1 font-mono">
                  클릭하거나 파일을 드래그하여 업로드
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  영수증, 거래 명세서 등을 첨부할 수 있습니다
                </p>
              </div>

              {/* Attachment list */}
              {attachments.length > 0 && (
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded border-2"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="size-4 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate font-mono">
                            {file.name}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono">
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
                className="border-2 font-mono"
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-slate-900 dark:bg-slate-100 text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-200 font-mono border-2 border-slate-900 dark:border-slate-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] transition-all"
              >
                {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                {transaction ? "수정" : "등록"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
