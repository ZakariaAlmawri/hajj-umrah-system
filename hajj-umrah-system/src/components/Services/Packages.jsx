import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Package, Plus, Edit, Trash2, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api'; // تأكد من صحة المسار

const Packages = () => {
  // --- States for fetched data ---
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [transportations, setTransportations] = useState([]);
  const [caterings, setCaterings] = useState([]);
  const [otherServices, setOtherServices] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  // --- State for the form dialog ---
  const [formData, setFormData] = useState({
    name: '', type: 'عمرة', duration: 7, currency_id: '',
    hotel_id: '', transportation_id: '', catering_id: '', other_service_ids: [],
    profit_margin: 15, description: '', room_occupancy_basis: 4,
  });

  const [calculatedCost, setCalculatedCost] = useState(0); // This cost is ALWAYS in the system's default currency
  const [editingPackage, setEditingPackage] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // --- Data Fetching Effect ---
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [pkgs, htls, trans, cats, others, currs] = await Promise.all([
          apiService.getPackages(), apiService.getHotels(), apiService.getTransportations(),
          apiService.getCateringServices(), apiService.getOtherServices(), apiService.getCurrencies(),
        ]);
        setPackages(pkgs.packages || []);
        setHotels(htls.hotels || []);
        setTransportations(trans.transportations || []);
        setCaterings(cats.catering_services || []);
        setOtherServices(others.other_services || []);
        setCurrencies(currs.currencies || []);

        const defaultCurrency = currs.currencies.find(c => c.is_default);
        if (defaultCurrency && !formData.currency_id) {
          setFormData(prev => ({ ...prev, currency_id: defaultCurrency.id.toString() }));
        }
      } catch (error) {
        toast.error("فشل في تحميل بيانات الخدمات: " + error.message);
      }
    };
    fetchAllData();
  }, []);

  // --- Cost Calculation Effect with Currency Conversion ---
  useEffect(() => {
    const calculateTotalCost = () => {
      const defaultCurrency = currencies.find(c => c.is_default);
      if (!defaultCurrency || currencies.length === 0) return;

      let totalCostInDefaultCurrency = 0;
      const duration = Number(formData.duration) || 0;
      if (duration === 0) {
        setCalculatedCost(0);
        return;
      }
      
      const getExchangeRate = (currencyId) => {
        const currency = currencies.find(c => c.id === currencyId);
        return currency ? currency.exchange_rate : 1;
      };

      // 1. Hotel Cost
      if (formData.hotel_id) {
        const hotel = hotels.find(h => h.id === Number(formData.hotel_id));
        if (hotel) {
          const basis = Number(formData.room_occupancy_basis);
          let roomPrice = 0;
          if (basis === 4) roomPrice = hotel.quad_room_price;
          else if (basis === 3) roomPrice = hotel.triple_room_price;
          else if (basis === 2) roomPrice = hotel.double_room_price;
          else if (basis === 1) roomPrice = hotel.single_room_price;
          
          if (basis > 0) {
            const costPerPersonPerNight = roomPrice / basis;
            const totalCostInHotelCurrency = costPerPersonPerNight * duration;
            totalCostInDefaultCurrency += totalCostInHotelCurrency * getExchangeRate(hotel.currency.id);
          }
        }
      }
      
      // 2. Transportation Cost
      if (formData.transportation_id) {
        const transport = transportations.find(t => t.id === Number(formData.transportation_id));
        if (transport) {
          totalCostInDefaultCurrency += transport.price_per_person * getExchangeRate(transport.currency.id);
        }
      }

      // 3. Catering Cost
      if (formData.catering_id) {
        const catering = caterings.find(c => c.id === Number(formData.catering_id));
        if (catering) {
          const totalCostInCateringCurrency = catering.price_per_day * duration;
          totalCostInDefaultCurrency += totalCostInCateringCurrency * getExchangeRate(catering.currency.id);
        }
      }

      // 4. Other Services Cost
      formData.other_service_ids.forEach(serviceId => {
        const service = otherServices.find(s => s.id === serviceId);
        if (service) {
          totalCostInDefaultCurrency += service.price * getExchangeRate(service.currency.id);
        }
      });
      
      setCalculatedCost(totalCostInDefaultCurrency);
    };
    calculateTotalCost();
  }, [formData, currencies, hotels, transportations, caterings, otherServices]);

  // --- Helper Functions ---
  const finalPrice = () => {
    const costInDefaultCurrency = parseFloat(calculatedCost);
    const margin = parseFloat(formData.profit_margin) / 100;
    
    const finalPriceInDefaultCurrency = (costInDefaultCurrency > 0 && margin >= 0 && margin < 1)
      ? costInDefaultCurrency / (1 - margin)
      : costInDefaultCurrency;

    const selectedCurrency = currencies.find(c => c.id === Number(formData.currency_id));
    if (!selectedCurrency) return "0.00";

    const finalDisplayPrice = finalPriceInDefaultCurrency / selectedCurrency.exchange_rate;
    return finalDisplayPrice.toFixed(2);
  };
  
  const getCurrencySymbol = (currencyId) => {
    const currency = currencies.find(c => c.id === Number(currencyId));
    return currency ? currency.symbol : '';
  };

  const resetForm = () => {
    const defaultCurrency = currencies.find(c => c.is_default);
    setFormData({
      name: '', type: 'عمرة', duration: 7, currency_id: defaultCurrency ? defaultCurrency.id.toString() : '',
      hotel_id: '', transportation_id: '', catering_id: '', other_service_ids: [],
      profit_margin: 15, description: '', room_occupancy_basis: 4,
    });
    setEditingPackage(null);
  };

  // --- Event Handlers ---
  const handleOpenDialog = (pkg = null) => {
    if (pkg) {
      setEditingPackage(pkg);
      setFormData({
        name: pkg.name, type: pkg.type, duration: pkg.duration,
        currency_id: pkg.currency.id.toString(),
        hotel_id: pkg.hotel?.id.toString() || '',
        transportation_id: pkg.transportation?.id.toString() || '',
        catering_id: pkg.catering?.id.toString() || '',
        other_service_ids: pkg.other_services.map(s => s.id),
        profit_margin: pkg.profit_margin,
        description: pkg.description || '',
        room_occupancy_basis: pkg.room_occupancy_basis,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleServiceChange = (serviceId, checked) => {
    setFormData(prev => ({ ...prev,
      other_service_ids: checked ? [...prev.other_service_ids, serviceId] : prev.other_service_ids.filter(id => id !== serviceId)
    }));
  };

  const handleSavePackage = async () => {
    const cost = parseFloat(calculatedCost);
    const price = parseFloat(finalPrice());

    const payload = { ...formData,
      hotel_id: formData.hotel_id || null, transportation_id: formData.transportation_id || null, catering_id: formData.catering_id || null,
      total_cost: cost, total_price: price,
    };

    try {
      if (editingPackage) {
        await apiService.updatePackage(editingPackage.id, payload);
        toast.success("تم تحديث الباقة بنجاح!");
      } else {
        await apiService.createPackage(payload);
        toast.success("تم إنشاء الباقة بنجاح!");
      }
      const res = await apiService.getPackages();
      setPackages(res.packages || []);
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("حدث خطأ: " + error.message);
    }
  };

  const handleDeletePackage = async (packageId) => {
    if (confirm("هل أنت متأكد من حذف هذه الباقة؟")) {
      try {
        await apiService.deletePackage(packageId);
        toast.success("تم حذف الباقة بنجاح.");
        setPackages(prev => prev.filter(p => p.id !== packageId));
      } catch (error) {
        toast.error("فشل حذف الباقة: " + error.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">الباقات المتكاملة</h1>
          <p className="text-gray-600">إنشاء وإدارة باقات الحج والعمرة المتكاملة</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="flex items-center space-x-2 space-x-reverse">
          <Plus className="h-4 w-4" />
          <span>إنشاء باقة جديدة</span>
        </Button>
      </div>

      {/* Main Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingPackage ? 'تعديل الباقة' : 'إنشاء باقة جديدة'}</DialogTitle></DialogHeader>
          <div className="space-y-6 p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-6">
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="name">اسم الباقة</Label>
                <Input id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">النوع</Label>
                <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                  <SelectTrigger id="type"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="عمرة">عمرة</SelectItem><SelectItem value="حج">حج</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">المدة (أيام)</Label>
                <Input id="duration" type="number" value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-6">
              <div className="space-y-2">
                <Label>أساس تسعير الغرفة</Label>
                <Select value={String(formData.room_occupancy_basis)} onValueChange={v => setFormData({...formData, room_occupancy_basis: Number(v)})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="4">رباعي</SelectItem><SelectItem value="3">ثلاثي</SelectItem><SelectItem value="2">مزدوج</SelectItem><SelectItem value="1">مفرد</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profit_margin">هامش الربح (%)</Label>
                <Input id="profit_margin" type="number" value={formData.profit_margin} onChange={e => setFormData({...formData, profit_margin: Number(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency_id">عملة الباقة</Label>
                <Select value={formData.currency_id} onValueChange={v => setFormData({...formData, currency_id: v})}>
                  <SelectTrigger id="currency_id"><SelectValue placeholder="..." /></SelectTrigger>
                  <SelectContent>{currencies.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2"><Label>الفندق</Label><Select value={formData.hotel_id} onValueChange={v => setFormData({...formData, hotel_id: v})}><SelectTrigger><SelectValue placeholder="اختر الفندق" /></SelectTrigger><SelectContent>{hotels.map(h => <SelectItem key={h.id} value={String(h.id)}>{`${h.name} (${h.rating.value} نجوم)`}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>النقل</Label><Select value={formData.transportation_id} onValueChange={v => setFormData({...formData, transportation_id: v})}><SelectTrigger><SelectValue placeholder="اختر النقل" /></SelectTrigger><SelectContent>{transportations.map(t => <SelectItem key={t.id} value={String(t.id)}>{`${t.company_name} (${t.bus_type.name})`}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>الإعاشة</Label><Select value={formData.catering_id} onValueChange={v => setFormData({...formData, catering_id: v})}><SelectTrigger><SelectValue placeholder="اختر الإعاشة" /></SelectTrigger><SelectContent>{caterings.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="space-y-2">
              <Label>الخدمات الإضافية</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 border p-3 rounded-md max-h-40 overflow-y-auto">
                {otherServices.map(s => (<div key={s.id} className="flex items-center space-x-2 space-x-reverse"><Checkbox id={`s-${s.id}`} checked={formData.other_service_ids.includes(s.id)} onCheckedChange={c => handleServiceChange(s.id, c)} /><Label htmlFor={`s-${s.id}`} className="text-sm font-normal cursor-pointer">{`${s.name} (+${s.price} ${getCurrencySymbol(s.currency.id)})`}</Label></div>))}
              </div>
            </div>
            <Textarea placeholder="وصف تفصيلي للباقة..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <div className="p-4 bg-gray-50 rounded-lg grid grid-cols-2 gap-4">
              <div><Label className="text-xs text-gray-500">التكلفة الإجمالية (بالعملة الافتراضية)</Label><p className="text-xl font-mono font-bold">{calculatedCost.toFixed(2)} {getCurrencySymbol(currencies.find(c=>c.is_default)?.id)}</p></div>
              <div className="text-left"><Label className="text-xs text-gray-500">السعر النهائي (بعملة الباقة)</Label><p className="text-2xl font-bold text-green-600">{finalPrice()} {getCurrencySymbol(formData.currency_id)}</p></div>
            </div>
            <div className="flex justify-end pt-4 space-x-2 space-x-reverse"><Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button><Button onClick={handleSavePackage}>{editingPackage ? 'حفظ التعديلات' : 'إنشاء الباقة'}</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Display Packages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {packages.map((pkg) => (
          <Card key={pkg.id}>
            <CardHeader>
              <div className="flex items-center justify-between"><CardTitle className="text-xl">{pkg.name}</CardTitle><Badge className={pkg.type === 'حج' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>{pkg.type}</Badge></div>
              <div className="flex items-center space-x-4 space-x-reverse pt-2">
                <div className="flex items-center space-x-1 space-x-reverse"><DollarSign className="w-5 h-5 text-green-600" /><span className="text-2xl font-bold text-green-600">{pkg.total_price} {pkg.currency.symbol}</span></div>
                <span className="text-gray-500">{pkg.duration} أيام</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pkg.hotel && <div><h4 className="font-semibold text-sm">الفندق:</h4><p className="text-sm">{pkg.hotel.name}</p></div>}
                {pkg.transportation && <div><h4 className="font-semibold text-sm">النقل:</h4><p className="text-sm">{pkg.transportation.company_name}</p></div>}
                {pkg.other_services.length > 0 && (<div><h4 className="font-semibold text-sm">خدمات إضافية:</h4><div className="flex flex-wrap gap-1">{pkg.other_services.map(s => <Badge key={s.id} variant="secondary" className="text-xs">{s.name}</Badge>)}</div></div>)}
                <div className="flex items-center justify-between pt-2"><span className="text-sm text-gray-600">هامش الربح: {pkg.profit_margin}%</span><Badge variant={pkg.status === 'active' ? 'default' : 'secondary'}>{pkg.status === 'active' ? 'متاح' : 'غير متاح'}</Badge></div>
                <div className="flex items-center space-x-2 space-x-reverse pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleOpenDialog(pkg)}><Edit className="h-4 w-4 ml-1" />تعديل</Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeletePackage(pkg.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Display Packages Table */}
      <Card>
        <CardHeader><CardTitle>جدول ملخص الباقات</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>اسم الباقة</TableHead><TableHead>النوع</TableHead><TableHead>المدة</TableHead><TableHead>السعر</TableHead><TableHead>الحالة</TableHead><TableHead className="text-right">الإجراءات</TableHead></TableRow></TableHeader>
            <TableBody>
              {packages.length > 0 ? packages.map((pkg) => (
                <TableRow key={pkg.id}>
                  <TableCell className="font-medium">{pkg.name}</TableCell>
                  <TableCell><Badge className={pkg.type === 'حج' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>{pkg.type}</Badge></TableCell>
                  <TableCell>{pkg.duration} أيام</TableCell>
                  <TableCell>{pkg.total_price} {pkg.currency.symbol}</TableCell>
                  <TableCell><Badge variant={pkg.status === 'active' ? 'default' : 'secondary'}>{pkg.status === 'active' ? 'متاح' : 'غير متاح'}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleOpenDialog(pkg)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeletePackage(pkg.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={6} className="text-center">لا توجد باقات لعرضها.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default Packages;