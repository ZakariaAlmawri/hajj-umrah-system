// src/components/Services/Hotels.jsx

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Hotel, Plus, Edit, Trash2, Star, MapPin, Building } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api'; // تأكد من أن هذا المسار صحيح لمشروعك

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  const [formData, setFormData] = useState({
    name: '', city_id: '', address: '', rating_id: '',
    single_room_price: '', double_room_price: '', triple_room_price: '', quad_room_price: '',
    currency_id: '', description: ''
  });

  const [editingHotel, setEditingHotel] = useState(null);
  const [isMainDialogOpen, setIsMainDialogOpen] = useState(false);
  const [isCityDialogOpen, setIsCityDialogOpen] = useState(false);
  const [isRatingDialogOpen, setIsRatingDialogOpen] = useState(false);
  
  const [newCityName, setNewCityName] = useState('');
  const [newRatingValue, setNewRatingValue] = useState('');

  const defaultCurrency = currencies.find(c => c.is_default);
  const selectedCurrency = currencies.find(c => c.id === parseInt(formData.currency_id));

  // Fetch initial data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [hotelsRes, citiesRes, ratingsRes, currenciesRes] = await Promise.all([
        apiService.getHotels(),
        apiService.getCities(),
        apiService.getRatings(),
        apiService.getCurrencies()
      ]);
      setHotels(hotelsRes.hotels || []);
      setCities(citiesRes.cities || []);
      setRatings(ratingsRes.ratings || []);
      setCurrencies(currenciesRes.currencies || []);
      
      // Set default currency in form
      const defaultCurr = currenciesRes.currencies.find(c => c.is_default);
      if (defaultCurr) {
        setFormData(prev => ({ ...prev, currency_id: defaultCurr.id.toString() }));
      }
    } catch (error) {
      toast.error('فشل في جلب البيانات: ' + error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', city_id: '', address: '', rating_id: '',
      single_room_price: '', double_room_price: '', triple_room_price: '', quad_room_price: '',
      currency_id: defaultCurrency ? defaultCurrency.id.toString() : '', description: ''
    });
    setEditingHotel(null);
  };

  const handleOpenDialog = (hotel = null) => {
    if (hotel) {
      setEditingHotel(hotel);
      setFormData({
        name: hotel.name,
        city_id: hotel.city.id.toString(),
        address: hotel.address,
        rating_id: hotel.rating.id.toString(),
        single_room_price: hotel.single_room_price,
        double_room_price: hotel.double_room_price,
        triple_room_price: hotel.triple_room_price,
        quad_room_price: hotel.quad_room_price,
        currency_id: hotel.currency.id.toString(),
        description: hotel.description || ''
      });
    } else {
      resetForm();
    }
    setIsMainDialogOpen(true);
  };

  const handleFormChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const handleSelectChange = (id, value) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSaveHotel = async () => {
    if (!formData.name || !formData.city_id || !formData.address) {
      toast.error('الرجاء تعبئة الحقول الأساسية: اسم الفندق، المدينة، والعنوان.');
      return;
    }

    try {
      if (editingHotel) {
        await apiService.updateHotel(editingHotel.id, formData);
        toast.success('تم تحديث الفندق بنجاح');
      } else {
        await apiService.createHotel(formData);
        toast.success('تمت إضافة الفندق بنجاح');
      }
      fetchData();
      setIsMainDialogOpen(false);
    } catch (error) {
      toast.error('فشل حفظ الفندق: ' + error.message);
    }
  };

  const handleDeleteHotel = async (hotelId) => {
    if (confirm('هل أنت متأكد من حذف هذا الفندق؟')) {
      try {
        await apiService.deleteHotel(hotelId);
        toast.success('تم حذف الفندق بنجاح');
        fetchData();
      } catch (error) {
        toast.error('فشل حذف الفندق: ' + error.message);
      }
    }
  };
  
  const handleAddCity = async () => {
    if (!newCityName.trim()) {
      toast.error("اسم المدينة لا يمكن أن يكون فارغاً.");
      return;
    }
    try {
      const response = await apiService.createCity({ name: newCityName });
      const newCity = response.city;
      toast.success("تمت إضافة المدينة بنجاح");
      setCities(prev => [...prev, newCity]);
      setFormData(prev => ({...prev, city_id: newCity.id.toString()}));
      setNewCityName('');
      setIsCityDialogOpen(false);
    } catch (error) {
      toast.error("فشل إضافة المدينة: " + error.message);
    }
  };
  
  const handleAddRating = async () => {
    if (!newRatingValue.trim()) {
      toast.error("قيمة التصنيف لا يمكن أن تكون فارغة.");
      return;
    }
    try {
      const response = await apiService.createRating({ value: newRatingValue });
      const newRating = response.rating;
      toast.success("تمت إضافة التصنيف بنجاح");
      setRatings(prev => [...prev, newRating]);
      setFormData(prev => ({...prev, rating_id: newRating.id.toString()}));
      setNewRatingValue('');
      setIsRatingDialogOpen(false);
    } catch (error) {
      toast.error("فشل إضافة التصنيف: " + error.message);
    }
  };

  const renderStars = (ratingValue) => {
    const numStars = parseInt(ratingValue, 10);
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < numStars ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الفنادق</h1>
          <p className="text-gray-600">إدارة الفنادق المتعاقد معها وأسعار الغرف</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="flex items-center space-x-2 space-x-reverse">
          <Plus className="h-4 w-4" />
          <span>إضافة فندق</span>
        </Button>
      </div>

      {/* Main Dialog for Add/Edit Hotel */}
      <Dialog open={isMainDialogOpen} onOpenChange={setIsMainDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingHotel ? 'تعديل بيانات الفندق' : 'إضافة فندق جديد'}</DialogTitle>
            <DialogDescription>أدخل بيانات الفندق وأسعار الغرف</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم الفندق</Label>
                <Input id="name" value={formData.name} onChange={handleFormChange} placeholder="أدخل اسم الفندق" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city_id">المدينة</Label>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Select value={formData.city_id} onValueChange={(value) => handleSelectChange('city_id', value)}>
                    <SelectTrigger><SelectValue placeholder="اختر المدينة" /></SelectTrigger>
                    <SelectContent>
                      {cities.map(city => <SelectItem key={city.id} value={city.id.toString()}>{city.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={() => setIsCityDialogOpen(true)}><Plus className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">العنوان</Label>
              <Textarea id="address" value={formData.address} onChange={handleFormChange} placeholder="أدخل عنوان الفندق" rows={2} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rating_id">التصنيف (نجوم)</Label>
                 <div className="flex items-center space-x-2 space-x-reverse">
                  <Select value={formData.rating_id} onValueChange={(value) => handleSelectChange('rating_id', value)}>
                    <SelectTrigger><SelectValue placeholder="اختر التصنيف" /></SelectTrigger>
                    <SelectContent>
                      {ratings.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.value} نجوم</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={() => setIsRatingDialogOpen(true)}><Plus className="h-4 w-4" /></Button>
                </div>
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
              <div className="space-y-2 p-3 bg-blue-50 rounded-md border border-blue-200">
                  <Label>سعر الصرف مقابل العملة الافتراضية ({defaultCurrency?.name})</Label>
                  <Input type="number" value={selectedCurrency.exchange_rate} readOnly disabled 
                    className="bg-gray-100 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500">
                    1 {defaultCurrency?.symbol} = {selectedCurrency.exchange_rate} {selectedCurrency.symbol}
                  </p>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              {[
                {id: 'single_room_price', label: 'سعر الغرفة المفردة'},
                {id: 'double_room_price', label: 'سعر الغرفة المزدوجة'},
                {id: 'triple_room_price', label: 'سعر الغرفة الثلاثية'},
                {id: 'quad_room_price', label: 'سعر الغرفة الرباعية'},
              ].map(field => (
                <div key={field.id} className="space-y-2">
                  <Label htmlFor={field.id}>{field.label}</Label>
                  <Input id={field.id} type="number" value={formData[field.id]} onChange={handleFormChange} placeholder="0.00" />
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-2 space-x-reverse pt-4">
              <Button variant="outline" onClick={() => setIsMainDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleSaveHotel}>{editingHotel ? 'حفظ التغييرات' : 'إضافة الفندق'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Dialog for adding a new City */}
      <Dialog open={isCityDialogOpen} onOpenChange={setIsCityDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة مدينة جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="newCity">اسم المدينة</Label>
            <Input id="newCity" value={newCityName} onChange={(e) => setNewCityName(e.target.value)} placeholder="مثال: مكة المكرمة" />
            <div className="flex justify-end space-x-2 space-x-reverse">
              <Button variant="outline" onClick={() => setIsCityDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddCity}>إضافة</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Dialog for adding a new Rating */}
      <Dialog open={isRatingDialogOpen} onOpenChange={setIsRatingDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة تصنيف جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="newRating">قيمة التصنيف (رقم)</Label>
            <Input id="newRating" type="number" value={newRatingValue} onChange={(e) => setNewRatingValue(e.target.value)} placeholder="مثال: 5" />
            <div className="flex justify-end space-x-2 space-x-reverse">
              <Button variant="outline" onClick={() => setIsRatingDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddRating}>إضافة</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Hotels Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse"><Hotel className="h-5 w-5" /><span>قائمة الفنادق</span></CardTitle>
          <CardDescription>جميع الفنادق المتعاقد معها</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم الفندق</TableHead>
                <TableHead>المدينة</TableHead>
                <TableHead>التصنيف</TableHead>
                <TableHead>أسعار الغرف</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hotels.length > 0 ? hotels.map((hotel) => (
                <TableRow key={hotel.id}>
                  <TableCell>
                    <div className="font-medium">{hotel.name}</div>
                    <div className="text-sm text-gray-500 flex items-center"><MapPin className="w-3 h-3 ml-1" />{hotel.address}</div>
                  </TableCell>
                  <TableCell>{hotel.city.name}</TableCell>
                  <TableCell><div className="flex items-center space-x-1">{renderStars(hotel.rating.value)}</div></TableCell>
                  <TableCell>
                    <ul className="text-xs list-disc pr-4">
                      <li>مفردة: {hotel.single_room_price} {hotel.currency.symbol}</li>
                      <li>مزدوجة: {hotel.double_room_price} {hotel.currency.symbol}</li>
                      <li>ثلاثية: {hotel.triple_room_price} {hotel.currency.symbol}</li>
                      <li>رباعية: {hotel.quad_room_price} {hotel.currency.symbol}</li>
                    </ul>
                  </TableCell>
                  <TableCell>
                    <Badge variant={hotel.status === 'active' ? 'default' : 'secondary'}>{hotel.status === 'active' ? 'نشط' : 'غير نشط'}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleOpenDialog(hotel)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteHotel(hotel.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">لا توجد فنادق لعرضها حالياً.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Hotels;