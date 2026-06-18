import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Badge } from '../ui/badge'
import { Textarea } from '../ui/textarea'
import { Plus, Edit, Trash2, Search, FileText, Calendar, Building } from 'lucide-react'
import { toast } from 'sonner'

const PurchaseInvoices = () => {
  const [invoices, setInvoices] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [formData, setFormData] = useState({
    supplier_id: "",
    invoice_number: "",
    invoice_date: "",
    due_date: "",
    description: "",
    amount: "",
    tax_amount: "",
    total_amount: "",
    payment_status: "pending",
    notes: ""
  })

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("/api/suppliers", { 
        credentials: 'include' 
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      setSuppliers(data)
    } catch (error) {
      console.error("Error fetching suppliers:", error)
      toast.error("فشل في جلب بيانات الموردين")
    }
  }

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/purchase-invoices", {
        credentials: 'include'
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      setInvoices(data)
    } catch (error) {
      console.error("Error fetching purchase invoices:", error)
      toast.error("فشل في جلب بيانات فواتير المشتريات")
    }
  }

  useEffect(() => {
    fetchSuppliers()
    fetchInvoices()
  }, [])

  const filteredInvoices = invoices.filter(invoice =>
    invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.supplier_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const generateInvoiceNumber = () => {
    const year = new Date().getFullYear()
    const count = invoices.length + 1
    return `PUR-${year}-${count.toString().padStart(3, '0')}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      let response
      const invoiceData = {
        supplier_id: parseInt(formData.supplier_id),
        invoice_number: formData.invoice_number || generateInvoiceNumber(),
        invoice_date: formData.invoice_date,
        due_date: formData.due_date,
        description: formData.description,
        amount: parseFloat(formData.amount) || 0,
        tax_amount: parseFloat(formData.tax_amount) || 0,
        payment_status: formData.payment_status,
        notes: formData.notes
      }

      if (editingInvoice) {
        response = await fetch(`/api/purchase-invoices/${editingInvoice.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(invoiceData),
        })
      } else {
        response = await fetch("/api/purchase-invoices", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
          body: JSON.stringify(invoiceData),
        })
      }

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "فشل في حفظ بيانات فاتورة المشتريات")
      }

      toast.success(editingInvoice ? "تم تحديث فاتورة المشتريات بنجاح" : "تم إنشاء فاتورة المشتريات بنجاح")
      fetchInvoices() // Refresh the list
      resetForm()
    } catch (error) {
      console.error("Error saving invoice:", error)
      toast.error(error.message || "حدث خطأ أثناء حفظ فاتورة المشتريات")
    }
  }

  const resetForm = () => {
    setFormData({
      supplier_id: '',
      invoice_number: '',
      invoice_date: '',
      due_date: '',
      description: '',
      amount: '',
      tax_amount: '',
      total_amount: '',
      payment_status: 'pending',
      notes: ''
    })
    setEditingInvoice(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice)
    setFormData({
      supplier_id: invoice.supplier_id.toString(),
      invoice_number: invoice.invoice_number,
      invoice_date: invoice.invoice_date,
      due_date: invoice.due_date,
      description: invoice.description,
      amount: invoice.amount.toString(),
      tax_amount: invoice.tax_amount.toString(),
      total_amount: invoice.total_amount.toString(),
      payment_status: invoice.payment_status,
      notes: invoice.notes
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (invoiceId) => {
    if (window.confirm("هل أنت متأكد من حذف فاتورة المشتريات هذه؟")) {
      try {
        const response = await fetch(`/api/purchase-invoices/${invoiceId}`, {
          method: "DELETE",
          credentials: 'include' 
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || "فشل في حذف فاتورة المشتريات")
        }

        toast.success("تم حذف فاتورة المشتريات بنجاح")
        fetchInvoices() // Refresh the list
      } catch (error) {
        console.error("Error deleting invoice:", error)
        toast.error(error.message || "حدث خطأ أثناء حذف فاتورة المشتريات")
      }
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'في الانتظار', variant: 'secondary' },
      paid: { label: 'مدفوعة', variant: 'default' },
      overdue: { label: 'متأخرة', variant: 'destructive' },
      cancelled: { label: 'ملغاة', variant: 'outline' }
    }
    
    const config = statusConfig[status] || statusConfig.pending
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const calculateTotalAmount = () => {
    const amount = parseFloat(formData.amount) || 0
    const taxAmount = parseFloat(formData.tax_amount) || 0
    return amount + taxAmount
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">فواتير المشتريات</h1>
          <p className="text-muted-foreground">إدارة فواتير المشتريات من الموردين</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingInvoice(null)}>
              <Plus className="h-4 w-4 mr-2" />
              إنشاء فاتورة مشتريات
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingInvoice ? 'تعديل فاتورة المشتريات' : 'إنشاء فاتورة مشتريات جديدة'}
              </DialogTitle>
              <DialogDescription>
                {editingInvoice ? 'قم بتعديل بيانات فاتورة المشتريات' : 'أدخل بيانات فاتورة المشتريات الجديدة'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier_id">المورد *</Label>
                  <Select value={formData.supplier_id} onValueChange={(value) => setFormData({...formData, supplier_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المورد" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map(supplier => (
                        <SelectItem key={supplier.id} value={supplier.id.toString()}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="invoice_number">رقم الفاتورة</Label>
                  <Input
                    id="invoice_number"
                    value={formData.invoice_number}
                    onChange={(e) => setFormData({...formData, invoice_number: e.target.value})}
                    placeholder={generateInvoiceNumber()}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="invoice_date">تاريخ الفاتورة *</Label>
                  <Input
                    id="invoice_date"
                    type="date"
                    value={formData.invoice_date}
                    onChange={(e) => setFormData({...formData, invoice_date: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="due_date">تاريخ الاستحقاق</Label>
                  <Input
                    id="due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">وصف المشتريات *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                  placeholder="أدخل وصف المشتريات"
                  rows={2}
                />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">المبلغ الأساسي *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    required
                    placeholder="0.00"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="tax_amount">ضريبة القيمة المضافة</Label>
                  <Input
                    id="tax_amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.tax_amount}
                    onChange={(e) => setFormData({...formData, tax_amount: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>المبلغ الإجمالي</Label>
                  <Input
                    value={calculateTotalAmount().toFixed(2)}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="payment_status">حالة الدفع</Label>
                <Select value={formData.payment_status} onValueChange={(value) => setFormData({...formData, payment_status: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر حالة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">في الانتظار</SelectItem>
                    <SelectItem value="paid">مدفوعة</SelectItem>
                    <SelectItem value="overdue">متأخرة</SelectItem>
                    <SelectItem value="cancelled">ملغاة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="أدخل أي ملاحظات إضافية"
                  rows={2}
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  إلغاء
                </Button>
                <Button type="submit">
                  {editingInvoice ? 'تحديث' : 'إنشاء'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة فواتير المشتريات</CardTitle>
          <CardDescription>
            إجمالي الفواتير: {invoices.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="البحث في فواتير المشتريات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الفاتورة</TableHead>
                  <TableHead>المورد</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>المبلغ الإجمالي</TableHead>
                  <TableHead>حالة الدفع</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-2" />
                        <div>
                          <div className="font-medium">{invoice.invoice_number}</div>
                          <div className="text-sm text-muted-foreground">{invoice.description}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Building className="h-4 w-4 mr-2" />
                        {invoice.supplier_name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        <div>
                          <div>{invoice.invoice_date}</div>
                          {invoice.due_date && (
                            <div className="text-sm text-muted-foreground">
                              استحقاق: {invoice.due_date}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {invoice.total_amount.toLocaleString()} ر.س
                      </div>
                      {invoice.tax_amount > 0 && (
                        <div className="text-sm text-muted-foreground">
                          شامل ضريبة: {invoice.tax_amount.toLocaleString()} ر.س
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(invoice.payment_status)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(invoice)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(invoice.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default PurchaseInvoices

