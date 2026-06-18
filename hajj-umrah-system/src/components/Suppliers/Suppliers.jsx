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
import { Alert, AlertDescription } from '../ui/alert'
import { Plus, Edit, Trash2, Search, Phone, Mail, MapPin, AlertCircle, Building } from 'lucide-react'
import { toast } from 'sonner'
import apiService from '../../utils/api'
import { useAuth } from '../../contexts/AuthContext'

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // الخطوة 1: تبسيط الحالة لتطابق المودل الصحيح
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    contact_person: "",
    service_type: "", // تم التصحيح هنا
    payment_terms: "",
    notes: "",
    is_active: true
  })

  const { user } = useAuth()

  const serviceTypes = [
    { value: "hotels", label: "فنادق" },
    { value: "transportation", label: "نقل" },
    { value: "catering", label: "إطعام" },
    { value: "other", label: "أخرى" }
  ]

  const fetchSuppliers = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiService.getSuppliers()
      setSuppliers(data)
    } catch (error) {
      console.error("Error fetching suppliers:", error)
      setError('فشل في جلب بيانات الموردين: ' + error.message)
      toast.error("فشل في جلب بيانات الموردين")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSuppliers()
  }, [])

  const filteredSuppliers = suppliers.filter(supplier =>
    (supplier.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (supplier.email && supplier.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (supplier.phone || '').includes(searchTerm)
  );

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      contact_person: "",
      service_type: "",
      payment_terms: "",
      notes: "",
      is_active: true
    })
    setEditingSupplier(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (editingSupplier) {
        await apiService.updateSupplier(editingSupplier.id, formData)
        toast.success("تم تحديث المورد بنجاح")
      } else {
        await apiService.createSupplier(formData)
        toast.success("تم إضافة المورد بنجاح")
      }

      setIsDialogOpen(false)
      resetForm()
      fetchSuppliers()
    } catch (error) {
      console.error("Error saving supplier:", error)
      toast.error("فشل في حفظ بيانات المورد: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier)
    setFormData({
      name: supplier.name || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      contact_person: supplier.contact_person || "",
      service_type: supplier.service_type || "",
      payment_terms: supplier.payment_terms || "",
      notes: supplier.notes || "",
      is_active: supplier.is_active
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (supplier) => {
    if (!window.confirm(`هل أنت متأكد من حذف المورد "${supplier.name}"؟`)) {
      return
    }

    try {
      setLoading(true)
      await apiService.deleteSupplier(supplier.id)
      toast.success("تم حذف المورد بنجاح")
      fetchSuppliers()
    } catch (error) {
      console.error("Error deleting supplier:", error)
      toast.error("فشل في حذف المورد: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const getServiceTypeLabel = (value) => {
    const service = serviceTypes.find(s => s.value === value)
    return service ? service.label : value
  }
  
   return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            إدارة الموردين
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  إضافة مورد جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md h-[90vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-4 flex-shrink-0">
                  <DialogTitle>
                    {editingSupplier ? "تعديل المورد" : "إضافة مورد جديد"}
                  </DialogTitle>
                  <DialogDescription>
                    أدخل بيانات المورد المطلوبة.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex-grow overflow-y-auto px-6">
                  <form id="supplier-form" onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* الخطوة 2: تبسيط النموذج ليشمل الحقول الصحيحة فقط */}
                    <div className="space-y-2">
                      <Label htmlFor="name">اسم المورد/الشركة *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        placeholder="أدخل اسم المورد"
                        required
                        disabled={loading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف *</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        placeholder="أدخل رقم الهاتف"
                        required
                        disabled={loading}
                      />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="contact_person">الشخص المسؤول</Label>
                      <Input
                        id="contact_person"
                        value={formData.contact_person}
                        onChange={(e) => handleInputChange("contact_person", e.target.value)}
                        placeholder="أدخل اسم الشخص المسؤول"
                        disabled={loading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">البريد الإلكتروني</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="أدخل البريد الإلكتروني"
                        disabled={loading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="service_type">نوع الخدمة</Label>
                      <Select 
                        value={formData.service_type} 
                        onValueChange={(value) => handleInputChange("service_type", value)}
                        disabled={loading}
                      >
                        <SelectTrigger><SelectValue placeholder="اختر نوع الخدمة" /></SelectTrigger>
                        <SelectContent>
                          {serviceTypes.map(st => (
                            <SelectItem key={st.value} value={st.value}>{st.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">العنوان</Label>
                      <Textarea id="address" value={formData.address} onChange={(e) => handleInputChange("address", e.target.value)} />
                    </div>
                  </form>
                </div>
                <DialogFooter className="p-6 pt-4 border-t flex-shrink-0">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={loading}>إلغاء</Button>
                  <Button type="submit" form="supplier-form" disabled={loading}>
                    {loading ? 'جاري الحفظ...' : (editingSupplier ? "حفظ التعديلات" : "إضافة")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardTitle>
          <CardDescription>
            إدارة بيانات الموردين وشركات الخدمات
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* ... Table and other components ... */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم المورد</TableHead>
                  <TableHead>نوع الخدمة</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>الشخص المسؤول</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell className="font-medium">{supplier.name}</TableCell>
                    <TableCell><Badge variant="outline">{getServiceTypeLabel(supplier.service_type)}</Badge></TableCell>
                    <TableCell>{supplier.phone}</TableCell>
                    <TableCell>{supplier.contact_person}</TableCell>
                    <TableCell><Badge variant={supplier.is_active ? 'default' : 'destructive'}>{supplier.is_active ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                    <TableCell className="text-right">
                       <div className="flex items-center justify-end space-x-1">
                          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleEdit(supplier)}><Edit className="w-4 h-4" /></Button>
                          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleDelete(supplier)}><Trash2 className="w-4 h-4" /></Button>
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

export default Suppliers