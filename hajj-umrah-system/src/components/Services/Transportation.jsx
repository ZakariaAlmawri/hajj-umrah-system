// src/components/Services/Transportation.jsx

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
import { Car, Plus, Edit, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import apiService from '../../utils/api'; // تأكد من أن هذا المسار صحيح لمشروعك

const Transportation = () => {
  const [transportations, setTransportations] = useState([])
  const [busTypes, setBusTypes] = useState([])
  const [currencies, setCurrencies] = useState([])

  const [formData, setFormData] = useState({
    company_name: '', bus_type_id: '', capacity: '', 
    price_per_person: '', currency_id: '', route: '', features: ''
  })

  const [editingTransportation, setEditingTransportation] = useState(null)
  const [isMainDialogOpen, setIsMainDialogOpen] = useState(false)
  const [isBusTypeDialogOpen, setIsBusTypeDialogOpen] = useState(false)
  const [newBusTypeName, setNewBusTypeName] = useState('')

  const defaultCurrency = currencies.find(c => c.is_default)
  const selectedCurrency = currencies.find(c => c.id === parseInt(formData.currency_id))

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [transRes, typesRes, currRes] = await Promise.all([
        apiService.getTransportations(),
        apiService.getBusTypes(),
        apiService.getCurrencies()
      ])
      setTransportations(transRes.transportations || [])
      setBusTypes(typesRes.bus_types || [])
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
      company_name: '', bus_type_id: '', capacity: '', 
      price_per_person: '', currency_id: defaultCurrency ? defaultCurrency.id.toString() : '', 
      route: '', features: ''
    })
    setEditingTransportation(null)
  }

  const handleOpenDialog = (transportation = null) => {
    if (transportation) {
      setEditingTransportation(transportation)
      setFormData({
        company_name: transportation.company_name,
        bus_type_id: transportation.bus_type.id.toString(),
        capacity: transportation.capacity,
        price_per_person: transportation.price_per_person,
        currency_id: transportation.currency.id.toString(),
        route: transportation.route || '',
        features: transportation.features || ''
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

  const handleSaveTransportation = async () => {
    if (!formData.company_name || !formData.bus_type_id || !formData.capacity || !formData.price_per_person) {
      toast.error('الرجاء تعبئة جميع الحقول المطلوبة.')
      return
    }

    try {
      if (editingTransportation) {
        await apiService.updateTransportation(editingTransportation.id, formData)
        toast.success('تم تحديث وسيلة النقل بنجاح')
      } else {
        await apiService.createTransportation(formData)
        toast.success('تمت إضافة وسيلة النقل بنجاح')
      }
      fetchData()
      setIsMainDialogOpen(false)
    } catch (error) {
      toast.error('فشل حفظ البيانات: ' + error.message)
    }
  }

  const handleDeleteTransportation = async (id) => {
    if (confirm('هل أنت متأكد من حذف وسيلة النقل هذه؟')) {
      try {
        await apiService.deleteTransportation(id)
        toast.success('تم حذف وسيلة النقل بنجاح')
        fetchData()
      } catch (error) {
        toast.error('فشل الحذف: ' + error.message)
      }
    }
  }

  const handleAddBusType = async () => {
    if (!newBusTypeName.trim()) {
      toast.error('اسم نوع الحافلة لا يمكن أن يكون فارغاً.')
      return
    }
    try {
      const res = await apiService.createBusType({ name: newBusTypeName })
      const newType = res.bus_type
      toast.success('تمت إضافة النوع بنجاح')
      setBusTypes(prev => [...prev, newType])
      handleSelectChange('bus_type_id', newType.id.toString())
      setNewBusTypeName('')
      setIsBusTypeDialogOpen(false)
    } catch (error) {
      toast.error('فشل إضافة النوع: ' + error.message)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة النقل</h1>
          <p className="text-gray-600">إدارة شركات النقل المتعاقد معها وأنواع الحافلات</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="flex items-center space-x-2 space-x-reverse">
          <Plus className="h-4 w-4" />
          <span>إضافة وسيلة نقل</span>
        </Button>
      </div>

      {/* Main Dialog */}
      <Dialog open={isMainDialogOpen} onOpenChange={setIsMainDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTransportation ? 'تعديل وسيلة النقل' : 'إضافة وسيلة نقل جديدة'}</DialogTitle>
            <DialogDescription>أدخل بيانات شركة النقل ونوع الحافلة</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">اسم شركة النقل</Label>
                <Input id="company_name" value={formData.company_name} onChange={handleFormChange} placeholder="أدخل اسم الشركة" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bus_type_id">نوع الحافلة</Label>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Select value={formData.bus_type_id} onValueChange={(value) => handleSelectChange('bus_type_id', value)}>
                    <SelectTrigger><SelectValue placeholder="اختر نوع الحافلة" /></SelectTrigger>
                    <SelectContent>
                      {busTypes.map(bt => <SelectItem key={bt.id} value={bt.id.toString()}>{bt.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={() => setIsBusTypeDialogOpen(true)}><Plus className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="capacity">السعة (عدد المقاعد)</Label>
                <Input id="capacity" type="number" value={formData.capacity} onChange={handleFormChange} placeholder="45" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_per_person">السعر للشخص الواحد</Label>
                <Input id="price_per_person" type="number" value={formData.price_per_person} onChange={handleFormChange} placeholder="150" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency_id">العملة</Label>
                <Select value={formData.currency_id} onValueChange={(value) => handleSelectChange('currency_id', value)}>
                  <SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger>
                  <SelectContent>
                    {currencies.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} ({c.symbol})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedCurrency && !selectedCurrency.is_default && (
              <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                <Label>سعر الصرف ({defaultCurrency?.name})</Label>
                <Input type="number" value={selectedCurrency.exchange_rate} readOnly disabled />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="route">المسار</Label>
              <Input id="route" value={formData.route} onChange={handleFormChange} placeholder="مثل: جدة - مكة - المدينة" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="features">المميزات والخدمات</Label>
              <Textarea id="features" value={formData.features} onChange={handleFormChange} placeholder="مثل: مكيف، واي فاي، مقاعد مريحة" rows={3} />
            </div>

            <div className="flex justify-end space-x-2 space-x-reverse pt-4">
              <Button variant="outline" onClick={() => setIsMainDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleSaveTransportation}>{editingTransportation ? 'حفظ التغييرات' : 'إضافة'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Bus Type Dialog */}
      <Dialog open={isBusTypeDialogOpen} onOpenChange={setIsBusTypeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>إضافة نوع حافلة جديد</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="newBusType">اسم النوع</Label>
            <Input id="newBusType" value={newBusTypeName} onChange={(e) => setNewBusTypeName(e.target.value)} placeholder="مثال: سياحية فاخرة" />
            <div className="flex justify-end space-x-2 space-x-reverse">
              <Button variant="outline" onClick={() => setIsBusTypeDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddBusType}>إضافة</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transportation Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse"><Car className="h-5 w-5" /><span>قائمة وسائل النقل</span></CardTitle>
          <CardDescription>جميع شركات النقل المتعاقد معها</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>شركة النقل</TableHead>
                <TableHead>نوع الحافلة</TableHead>
                <TableHead>السعة</TableHead>
                <TableHead>السعر</TableHead>
                <TableHead>المسار</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transportations.length > 0 ? transportations.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.company_name}</TableCell>
                  <TableCell><Badge variant="outline">{t.bus_type.name}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1 space-x-reverse"><Users className="w-4 h-4 text-gray-500" /><span>{t.capacity}</span></div>
                  </TableCell>
                  <TableCell>{t.price_per_person} {t.currency.symbol}</TableCell>
                  <TableCell>{t.route}</TableCell>
                  <TableCell><Badge variant={t.status === 'active' ? 'default' : 'secondary'}>{t.status === 'active' ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleOpenDialog(t)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteTransportation(t.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={7} className="text-center">لا توجد بيانات نقل لعرضها.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default Transportation