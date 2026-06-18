import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, Train, Accessibility, Camera, ShoppingBag, Stethoscope, Wifi, Car, Plane, ShoppingCart, UserCheck, HeartHandshake, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api'; // تأكد من أن هذا المسار صحيح لمشروعك

const OtherServices = () => {
  const [otherServices, setOtherServices] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  const [formData, setFormData] = useState({
    name: '', service_category_id: '', price: '',
    currency_id: '', description: '', icon: 'Plus'
  });

  const [editingService, setEditingService] = useState(null);
  const [isMainDialogOpen, setIsMainDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const defaultCurrency = currencies.find(c => c.is_default);
  const selectedCurrency = currencies.find(c => c.id === parseInt(formData.currency_id));

  // -->> [تم التبسيط] قائمة الأيقونات الآن أبسط وأكثر مباشرة
  const lucideIcons = { 
    Plus, Train, Accessibility, Camera, ShoppingBag, Stethoscope, Wifi, Car, Plane, ShoppingCart, UserCheck, HeartHandshake, MapPin
  };
  
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [servicesRes, categoriesRes, currRes] = await Promise.all([
        apiService.getOtherServices(),
        apiService.getServiceCategories(),
        apiService.getCurrencies()
      ]);
      setOtherServices(servicesRes.other_services || []);
      setServiceCategories(categoriesRes.service_categories || []);
      setCurrencies(currRes.currencies || []);
      
      const defaultCurr = currRes.currencies.find(c => c.is_default);
      if (defaultCurr) {
        setFormData(prev => ({ ...prev, currency_id: defaultCurr.id.toString() }));
      }
    } catch (error) {
      toast.error('فشل في جلب البيانات: ' + error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', service_category_id: '', price: '',
      currency_id: defaultCurrency ? defaultCurrency.id.toString() : '',
      description: '', icon: 'Plus'
    });
    setEditingService(null);
  };

  const handleOpenDialog = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        service_category_id: service.category.id.toString(),
        price: service.price,
        currency_id: service.currency.id.toString(),
        description: service.description || '',
        icon: service.icon || 'Plus'
      });
    } else {
      resetForm();
    }
    setIsMainDialogOpen(true);
  };

  const handleSaveService = async () => {
    // ... (هذه الدالة تبقى كما هي)
    if (!formData.name || !formData.service_category_id || !formData.price) {
      toast.error('الرجاء تعبئة الحقول المطلوبة.');
      return;
    }
    try {
      if (editingService) {
        await apiService.updateOtherService(editingService.id, formData);
        toast.success('تم تحديث الخدمة بنجاح');
      } else {
        await apiService.createOtherService(formData);
        toast.success('تمت إضافة الخدمة بنجاح');
      }
      fetchData();
      setIsMainDialogOpen(false);
    } catch (error) {
      toast.error('فشل حفظ الخدمة: ' + error.message);
    }
  };

  const handleDeleteService = async (serviceId) => {
    // ... (هذه الدالة تبقى كما هي)
    if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
      try {
        await apiService.deleteOtherService(serviceId);
        toast.success('تم حذف الخدمة بنجاح');
        fetchData();
      } catch (error) {
        toast.error('فشل حذف الخدمة: ' + error.message);
      }
    }
  };

  const handleAddCategory = async () => {
    // ... (هذه الدالة تبقى كما هي)
    if (!newCategoryName.trim()) return;
    try {
      const res = await apiService.createServiceCategory({ name: newCategoryName });
      const newCategory = res.service_category;
      toast.success('تمت إضافة الفئة بنجاح');
      setServiceCategories(prev => [...prev, newCategory]);
      setFormData(prev => ({ ...prev, service_category_id: newCategory.id.toString() }));
      setNewCategoryName('');
      setIsCategoryDialogOpen(false);
    } catch (error) {
      toast.error('فشل إضافة الفئة: ' + error.message);
    }
  };
  
  const getIconComponent = (iconName) => {
    const IconComponent = lucideIcons[iconName] || Plus;
    return <IconComponent className="w-5 h-5" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الخدمات الأخرى</h1>
          <p className="text-gray-600">إدارة الخدمات الإضافية المتاحة للحجاج</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="flex items-center space-x-2 space-x-reverse">
          <Plus className="h-4 w-4" />
          <span>إضافة خدمة</span>
        </Button>
      </div>

      {/* Main Dialog */}
      <Dialog open={isMainDialogOpen} onOpenChange={setIsMainDialogOpen}>
        {/* -->> [تم التعديل] إزالة max-h و overflow-y-auto من هنا لحل المشكلة */}
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingService ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم الخدمة</Label>
                <Input id="name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service_category_id">فئة الخدمة</Label>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Select value={formData.service_category_id} onValueChange={(v) => setFormData({...formData, service_category_id: v})}>
                    <SelectTrigger><SelectValue placeholder="اختر الفئة" /></SelectTrigger>
                    <SelectContent>
                      {serviceCategories.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={() => setIsCategoryDialogOpen(true)}><Plus className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">السعر</Label>
                <Input id="price" type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency_id">العملة</Label>
                <Select value={formData.currency_id} onValueChange={(v) => setFormData({...formData, currency_id: v})}>
                  <SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger>
                  <SelectContent>
                    {currencies.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} ({c.symbol})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="icon">الأيقونة</Label>
                {/* -->> [تم التعديل] القائمة المنسدلة الآن أبسط */}
                <Select value={formData.icon} onValueChange={(v) => setFormData({...formData, icon: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الأيقونة" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(lucideIcons).map(iconName => (
                      <SelectItem key={iconName} value={iconName}>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          {getIconComponent(iconName)}
                          <span>{iconName}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {selectedCurrency && !selectedCurrency.is_default && (
              <div className="space-y-2 p-3 bg-blue-50 rounded-md border border-blue-200">
                  <Label>سعر الصرف مقابل العملة الافتراضية ({defaultCurrency?.name})</Label>
                  <Input 
                    type="number" value={selectedCurrency.exchange_rate} readOnly disabled 
                    className="bg-gray-100 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500">
                    1 {defaultCurrency?.symbol} = {selectedCurrency.exchange_rate} {selectedCurrency.symbol}
                  </p>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="description">وصف الخدمة</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="flex justify-end space-x-2 space-x-reverse pt-4">
              <Button variant="outline" onClick={() => setIsMainDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleSaveService}>{editingService ? 'حفظ التغييرات' : 'إضافة الخدمة'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Category Dialog */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
         {/* ... (هذا الجزء يبقى كما هو) */}
         <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>إضافة فئة خدمة جديدة</DialogTitle></DialogHeader>
            <div className="space-y-4">
                <Label htmlFor="newCategoryName">اسم الفئة</Label>
                <Input id="newCategoryName" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
                <div className="flex justify-end space-x-2 space-x-reverse">
                <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleAddCategory}>إضافة</Button>
                </div>
            </div>
         </DialogContent>
      </Dialog>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ... (هذا الجزء يبقى كما هو) */}
        {otherServices.length > 0 ? otherServices.map((service) => (
          <Card key={service.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 space-x-reverse">
                  {getIconComponent(service.icon)}
                  <CardTitle className="text-lg">{service.name}</CardTitle>
                </div>
                <Badge variant="secondary">{service.category.name}</Badge>
              </div>
              <CardDescription className="pt-2 min-h-[40px]">{service.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">السعر:</span>
                  <span className="font-semibold text-lg">{service.price} {service.currency.symbol}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">الحالة:</span>
                  <Badge variant={service.status === 'active' ? 'default' : 'secondary'}>{service.status === 'active' ? 'متاح' : 'غير متاح'}</Badge>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleOpenDialog(service)}><Edit className="h-4 w-4 ml-1" />تعديل</Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteService(service.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )) : (
          <p className="col-span-full text-center text-gray-500">لا توجد خدمات إضافية لعرضها.</p>
        )}
      </div>

      {/* Summary Table */}
      <Card>
        {/* ... (هذا الجزء يبقى كما هو) */}
        <CardHeader>
          <CardTitle>جدول الخدمات الإضافية</CardTitle>
          <CardDescription>جدول ملخص لجميع الخدمات الإضافية</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الخدمة</TableHead>
                <TableHead>الفئة</TableHead>
                <TableHead>السعر</TableHead>
                <TableHead>الوصف</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {otherServices.length > 0 ? otherServices.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      {getIconComponent(service.icon)}
                      <span className="font-medium">{service.name}</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="secondary">{service.category.name}</Badge></TableCell>
                  <TableCell>{service.price} {service.currency.symbol}</TableCell>
                  <TableCell className="max-w-xs truncate">{service.description}</TableCell>
                  <TableCell><Badge variant={service.status === 'active' ? 'default' : 'secondary'}>{service.status === 'active' ? 'متاح' : 'غير متاح'}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleOpenDialog(service)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteService(service.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={6} className="text-center">لا توجد خدمات إضافية لعرضها.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default OtherServices;