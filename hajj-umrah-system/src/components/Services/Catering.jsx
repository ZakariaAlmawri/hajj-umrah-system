// src/components/Services/Catering.jsx

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { UtensilsCrossed, Plus, Edit, Trash2, Clock } from 'lucide-react'
import { toast } from 'sonner'
import apiService from '../../utils/api'; // تأكد من أن هذا المسار صحيح لمشروعك

const Catering = () => {
  const [cateringServices, setCateringServices] = useState([])
  const [cateringTypes, setCateringTypes] = useState([])
  const [currencies, setCurrencies] = useState([])
  
  const [formData, setFormData] = useState({
    name: '', catering_type_id: '', price_per_day: '',
    currency_id: '', description: '', meals_per_day: ''
  })

  const [editingCatering, setEditingCatering] = useState(null)
  const [isMainDialogOpen, setIsMainDialogOpen] = useState(false)
  const [isTypeDialogOpen, setIsTypeDialogOpen] = useState(false)
  const [newCateringTypeName, setNewCateringTypeName] = useState('')

  const defaultCurrency = currencies.find(c => c.is_default)
  const selectedCurrency = currencies.find(c => c.id === parseInt(formData.currency_id))

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [servicesRes, typesRes, currRes] = await Promise.all([
        apiService.getCateringServices(),
        apiService.getCateringTypes(),
        apiService.getCurrencies()
      ])
      setCateringServices(servicesRes.catering_services || [])
      setCateringTypes(typesRes.catering_types || [])
      setCurrencies(currRes.currencies || [])
      
      const defaultCurr = currRes.currencies.find(c => c.is_default)
      if (defaultCurr) {
        setFormData(prev => ({ ...prev, currency_id: defaultCurr.id.toString() }))
      }
    } catch (error) {
      toast.error('فشل في جلب البيانات: ' + error.message)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '', catering_type_id: '', price_per_day: '',
      currency_id: defaultCurrency ? defaultCurrency.id.toString() : '',
      description: '', meals_per_day: ''
    })
    setEditingCatering(null)
  }

  const handleOpenDialog = (catering = null) => {
    if (catering) {
      setEditingCatering(catering)
      setFormData({
        name: catering.name,
        catering_type_id: catering.catering_type.id.toString(),
        price_per_day: catering.price_per_day,
        currency_id: catering.currency.id.toString(),
        description: catering.description || '',
        meals_per_day: catering.meals_per_day
      })
    } else {
      resetForm()
    }
    setIsMainDialogOpen(true)
  }

  const handleFormChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }))
  }

  const handleSelectChange = (id, value) => {
    setFormData(prev => ({ ...prev, [id]: value }))
  }
  
  const handleSaveCatering = async () => {
    if (!formData.name || !formData.catering_type_id || !formData.price_per_day) {
      toast.error('الرجاء تعبئة الحقول المطلوبة.')
      return
    }
    try {
      if (editingCatering) {
        await apiService.updateCateringService(editingCatering.id, formData)
        toast.success('تم تحديث باقة الإعاشة بنجاح')
      } else {
        await apiService.createCateringService(formData)
        toast.success('تمت إضافة باقة الإعاشة بنجاح')
      }
      fetchData()
      setIsMainDialogOpen(false)
    } catch (error) {
      toast.error('فشل حفظ البيانات: ' + error.message)
    }
  }
  
  const handleDeleteCatering = async (id) => {
    if (confirm('هل أنت متأكد من حذف باقة الإعاشة هذه؟')) {
      try {
        await apiService.deleteCateringService(id)
        toast.success('تم حذف باقة الإعاشة بنجاح')
        fetchData()
      } catch (error) {
        toast.error('فشل الحذف: ' + error.message)
      }
    }
  }

  const handleAddCateringType = async () => {
    if (!newCateringTypeName.trim()) {
      toast.error('اسم نوع الباقة مطلوب.')
      return
    }
    try {
      const res = await apiService.createCateringType({ name: newCateringTypeName })
      const newType = res.catering_type
      toast.success('تمت إضافة النوع بنجاح')
      setCateringTypes(prev => [...prev, newType])
      handleSelectChange('catering_type_id', newType.id.toString())
      setNewCateringTypeName('')
      setIsTypeDialogOpen(false)
    } catch (error) {
      toast.error('فشل إضافة النوع: ' + error.message)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الإعاشة</h1>
          <p className="text-gray-600">إدارة باقات الإعاشة المختلفة وأسعارها</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="flex items-center space-x-2 space-x-reverse">
          <Plus className="h-4 w-4" />
          <span>إضافة باقة إعاشة</span>
        </Button>
      </div>

      {/* Main Dialog */}
      <Dialog open={isMainDialogOpen} onOpenChange={setIsMainDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingCatering ? 'تعديل باقة الإعاشة' : 'إضافة باقة إعاشة جديدة'}</DialogTitle>
            <DialogDescription>أدخل بيانات باقة الإعاشة والسعر اليومي</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم الباقة</Label>
                <Input id="name" value={formData.name} onChange={handleFormChange} placeholder="أدخل اسم الباقة" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="catering_type_id">نوع الباقة</Label>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Select value={formData.catering_type_id} onValueChange={(v) => handleSelectChange('catering_type_id', v)}>
                    <SelectTrigger><SelectValue placeholder="اختر نوع الباقة" /></SelectTrigger>
                    <SelectContent>
                      {cateringTypes.map(ct => <SelectItem key={ct.id} value={ct.id.toString()}>{ct.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={() => setIsTypeDialogOpen(true)}><Plus className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price_per_day">السعر اليومي</Label>
                <Input id="price_per_day" type="number" value={formData.price_per_day} onChange={handleFormChange} placeholder="25" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency_id">العملة</Label>
                <Select value={formData.currency_id} onValueChange={(v) => handleSelectChange('currency_id', v)}>
                  <SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger>
                  <SelectContent>
                    {currencies.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} ({c.symbol})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meals_per_day">عدد الوجبات اليومية</Label>
                <Input id="meals_per_day" type="number" value={formData.meals_per_day} onChange={handleFormChange} placeholder="3" />
              </div>
            </div>
            {selectedCurrency && !selectedCurrency.is_default && (
              <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                <Label>سعر الصرف ({defaultCurrency?.name})</Label>
                <Input type="number" value={selectedCurrency.exchange_rate} readOnly disabled />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="description">وصف الباقة</Label>
              <Textarea id="description" value={formData.description} onChange={handleFormChange} placeholder="وصف تفصيلي للباقة" rows={3} />
            </div>
            <div className="flex justify-end space-x-2 space-x-reverse pt-4">
              <Button variant="outline" onClick={() => setIsMainDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleSaveCatering}>{editingCatering ? 'حفظ التغييرات' : 'إضافة الباقة'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Catering Type Dialog */}
      <Dialog open={isTypeDialogOpen} onOpenChange={setIsTypeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>إضافة نوع باقة جديد</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="newType">اسم النوع</Label>
            <Input id="newType" value={newCateringTypeName} onChange={(e) => setNewCateringTypeName(e.target.value)} placeholder="مثال: غداء وعشاء" />
            <div className="flex justify-end space-x-2 space-x-reverse">
              <Button variant="outline" onClick={() => setIsTypeDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddCateringType}>إضافة</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Catering Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cateringServices.map((catering) => (
          <Card key={catering.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{catering.name}</CardTitle>
                <Badge variant="secondary">{catering.catering_type.name}</Badge>
              </div>
              <CardDescription className="pt-2 min-h-[40px]">{catering.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><span className="text-sm text-gray-600">السعر اليومي:</span><span className="font-semibold text-lg">{catering.price_per_day} {catering.currency.symbol}</span></div>
                {catering.meals_per_day > 0 && (<div className="flex items-center justify-between"><span className="text-sm text-gray-600">عدد الوجبات:</span><div className="flex items-center space-x-1 space-x-reverse"><Clock className="w-4 h-4 text-gray-500" /><span>{catering.meals_per_day} وجبة</span></div></div>)}
                <div className="flex items-center justify-between"><span className="text-sm text-gray-600">الحالة:</span><Badge variant={catering.status === 'active' ? 'default' : 'secondary'}>{catering.status === 'active' ? 'نشط' : 'غير نشط'}</Badge></div>
                <div className="flex items-center space-x-2 space-x-reverse pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleOpenDialog(catering)}><Edit className="h-4 w-4 ml-1" />تعديل</Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteCatering(catering.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse"><UtensilsCrossed className="h-5 w-5" /><span>ملخص باقات الإعاشة</span></CardTitle>
          <CardDescription>جدول مقارنة سريع لجميع باقات الإعاشة</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم الباقة</TableHead><TableHead>النوع</TableHead><TableHead>السعر اليومي</TableHead><TableHead>عدد الوجبات</TableHead><TableHead>الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cateringServices.length > 0 ? cateringServices.map((catering) => (
                <TableRow key={catering.id}>
                  <TableCell className="font-medium">{catering.name}</TableCell>
                  <TableCell><Badge variant="secondary">{catering.catering_type.name}</Badge></TableCell>
                  <TableCell>{catering.price_per_day} {catering.currency.symbol}</TableCell>
                  <TableCell>{catering.meals_per_day > 0 ? `${catering.meals_per_day} وجبة` : 'مفتوح'}</TableCell>
                  <TableCell><Badge variant={catering.status === 'active' ? 'default' : 'secondary'}>{catering.status === 'active' ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={5} className="text-center">لا توجد باقات إعاشة لعرضها.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default Catering