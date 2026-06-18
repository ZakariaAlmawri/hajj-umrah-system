import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserCheck, Plus, Edit, Trash2, Search, User, Upload } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({});
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // --- [إضافة] حالات جديدة للتعامل مع رفع الصورة ---
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);


  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await apiService.getCustomers();
        setCustomers(response.customers || []);
      } catch (error) { toast.error("فشل في تحميل بيانات العملاء: " + error.message); }
    };
    fetchCustomers();
  }, []);

  const resetForm = () => {
    setFormData({ name: '', national_id: '', phone: '', email: '', address: '', date_of_birth: '', gender: '', passport_number: '' });
    setEditingCustomer(null);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleOpenDialog = (customer = null) => {
    resetForm();
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name, national_id: customer.national_id || '', phone: customer.phone,
        email: customer.email || '', address: customer.address || '', date_of_birth: customer.date_of_birth || '',
        gender: customer.gender || '', passport_number: customer.passport_number || ''
      });
      // --- [إضافة] عرض الصورة الحالية للعميل عند التعديل ---
      if (customer.image_url) {
        setPreviewUrl(`/static/uploads/customers/${customer.image_url}`);
      }
    }
    setIsDialogOpen(true);
  };
  
  // --- [إضافة] دالة لمعالجة اختيار الملف ---
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // --- [تعديل] دالة الحفظ لإرسال FormData ---
  const handleSaveCustomer = async () => {
    if (!formData.name || !formData.phone) {
      toast.error("الاسم ورقم الهاتف حقول مطلوبة.");
      return;
    }
    
    // ١. إنشاء كائن FormData
    const customerData = new FormData();
    
    // ٢. إضافة جميع البيانات النصية
    for (const key in formData) {
      if (formData[key]) { // إرسال الحقول غير الفارغة فقط
        customerData.append(key, formData[key]);
      }
    }
    
    // ٣. إضافة ملف الصورة إذا تم اختياره
    if (selectedFile) {
      customerData.append('image', selectedFile);
    }

    try {
      if (editingCustomer) {
        await apiService.upload(`/customers/${editingCustomer.id}`, 'PUT', customerData);
        toast.success("تم تحديث بيانات العميل بنجاح.");
      } else {
        await apiService.upload('/customers', 'POST', customerData);
        toast.success("تم إضافة العميل بنجاح.");
      }
      const response = await apiService.getCustomers();
      setCustomers(response.customers || []);
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("فشل حفظ البيانات: " + error.message);
    }
  };

  const handleDeleteCustomer = async (customerId) => {
    toast('هل أنت متأكد من حذف هذا العميل؟', {
      action: { label: 'تأكيد الحذف', onClick: async () => {
        try {
          await apiService.delete(`/customers/${customerId}`);
          toast.success("تم حذف العميل بنجاح.");
          setCustomers(prev => prev.filter(c => c.id !== customerId));
        } catch (error) { toast.error("فشل حذف العميل: " + error.message); }
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || (c.national_id && c.national_id.includes(searchTerm)) || c.phone.includes(searchTerm));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">إدارة العملاء</h1>
        <Button onClick={() => handleOpenDialog()}><Plus className="ml-2 h-4 w-4" />إضافة عميل</Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingCustomer ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4">
            {/* --- [إضافة] قسم الصورة --- */}
            <div className="col-span-1 flex flex-col items-center justify-center space-y-4">
              <div className="w-40 h-40 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                {previewUrl ? <img src={previewUrl} alt="معاينة" className="w-full h-full object-cover" /> : <User className="w-20 h-20 text-gray-400" />}
              </div>
              <Button variant="outline" onClick={() => fileInputRef.current.click()}>
                <Upload className="ml-2 h-4 w-4" />
                تحميل صورة
              </Button>
              <Input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>
            
            {/* --- قسم حقول البيانات --- */}
            <div className="col-span-2 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>الاسم الكامل</Label><Input value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} /></div>
                <div><Label>رقم الهاتف</Label><Input value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>رقم الهوية</Label><Input value={formData.national_id || ''} onChange={(e) => setFormData({...formData, national_id: e.target.value})} /></div>
                <div><Label>رقم جواز السفر</Label><Input value={formData.passport_number || ''} onChange={(e) => setFormData({...formData, passport_number: e.target.value})} /></div>
              </div>
               <div><Label>البريد الإلكتروني</Label><Input type="email" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} /></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>تاريخ الميلاد</Label><Input type="date" value={formData.date_of_birth || ''} onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})} /></div>
                <div><Label>الجنس</Label><Select value={formData.gender || ''} onValueChange={(v) => setFormData({...formData, gender: v})}><SelectTrigger><SelectValue placeholder="اختر الجنس" /></SelectTrigger><SelectContent><SelectItem value="ذكر">ذكر</SelectItem><SelectItem value="أنثى">أنثى</SelectItem></SelectContent></Select></div>
              </div>
              <div><Label>العنوان</Label><Input value={formData.address || ''} onChange={(e) => setFormData({...formData, address: e.target.value})} /></div>
            </div>
          </div>
          <div className="flex justify-end space-x-2 space-x-reverse p-4 border-t"><Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button><Button onClick={handleSaveCustomer}>{editingCustomer ? 'حفظ التغييرات' : 'إضافة العميل'}</Button></div>
        </DialogContent>
      </Dialog>
      
      <Card>
        <CardHeader><CardTitle>قائمة العملاء</CardTitle><div className="relative mt-2"><Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input placeholder="البحث بالاسم أو الهوية أو الهاتف..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-10 w-full md:w-1/3" /></div></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>العميل</TableHead><TableHead>الهوية/الجواز</TableHead><TableHead>الهاتف</TableHead><TableHead>الحالة</TableHead><TableHead className="text-right">الإجراءات</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium flex items-center">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex-shrink-0 mr-3 ml-3 overflow-hidden">
                        {customer.image_url ? <img src={`${API_URL}/static/uploads/customers/${customer.image_url}`} alt={customer.name} className="w-full h-full object-cover" /> : <User className="w-6 h-6 text-gray-400 m-auto"/>}
                      </div>
                      {customer.name}
                    </TableCell>
                    <TableCell>{customer.national_id || customer.passport_number}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell><Badge>{customer.status === 'active' ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2 space-x-reverse">
                        <Button variant="outline" size="sm" onClick={() => handleOpenDialog(customer)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteCustomer(customer.id)} className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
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

export default Customers;