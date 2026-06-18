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
import { MapPin, Plus, Edit, Trash2, Calendar, Users } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api'; // تأكد من صحة المسار

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [availablePackages, setAvailablePackages] = useState([]);
  const [formData, setFormData] = useState({
    name: '', type: 'عمرة', startDate: '', endDate: '',
    total_seats: '', package_ids: [], description: '', status: 'active',
  });
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [campaignsRes, packagesRes] = await Promise.all([
          apiService.getCampaigns(),
          apiService.getPackages()
        ]);
        setCampaigns(campaignsRes.campaigns || []);
        setAvailablePackages(packagesRes.packages || []);
      } catch (error) {
        toast.error("فشل في تحميل البيانات: " + error.message);
      }
    };
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '', type: 'عمرة', startDate: '', endDate: '',
      total_seats: '', package_ids: [], description: '', status: 'active',
    });
    setEditingCampaign(null);
  };

  const handleOpenDialog = (campaign = null) => {
    if (campaign) {
      setEditingCampaign(campaign);
      setFormData({
        name: campaign.name,
        type: campaign.type,
        startDate: campaign.start_date,
        endDate: campaign.end_date,
        total_seats: campaign.total_seats,
        package_ids: campaign.packages.map(p => p.id),
        description: campaign.description || '',
        status: campaign.status,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSaveCampaign = async () => {
    const payload = {
      name: formData.name, type: formData.type,
      start_date: formData.startDate, end_date: formData.endDate,
      total_seats: formData.total_seats, package_ids: formData.package_ids,
      description: formData.description
    };
    
    try {
      if (editingCampaign) {
        const updatePayload = { ...payload, status: formData.status };
        await apiService.updateCampaign(editingCampaign.id, updatePayload);
        toast.success("تم تحديث الحملة بنجاح");
      } else {
        await apiService.createCampaign(payload);
        toast.success("تم إنشاء الحملة بنجاح");
      }
      const res = await apiService.getCampaigns();
      setCampaigns(res.campaigns || []);
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("فشل حفظ الحملة: " + (error.message || "يرجى التحقق من المدخلات"));
    }
  };

  const handleDeleteCampaign = async (campaignId) => {
    if (confirm('هل أنت متأكد من حذف هذه الحملة؟')) {
      try {
        await apiService.deleteCampaign(campaignId);
        toast.success("تم حذف الحملة بنجاح");
        setCampaigns(prev => prev.filter(c => c.id !== campaignId));
      } catch (error) {
        toast.error("فشل حذف الحملة: " + error.message);
      }
    }
  };
  
  const handlePackageChange = (packageId, checked) => {
    setFormData(prev => ({
      ...prev,
      package_ids: checked 
        ? [...prev.package_ids, packageId] 
        : prev.package_ids.filter(id => id !== packageId)
    }));
  };

  const getOccupancyPercentage = (c) => Math.round((c.booked_seats / c.total_seats) * 100) || 0;
  const getStatusDisplay = (status) => ({ active: 'نشطة', completed: 'مكتملة', cancelled: 'ملغية' }[status] || 'غير معروف');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">إدارة الحملات</h1>
          <p className="text-gray-600">إنشاء وإدارة حملات الحج والعمرة</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="flex items-center space-x-2 space-x-reverse"><Plus className="h-4 w-4" /><span>إضافة حملة</span></Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingCampaign ? 'تعديل الحملة' : 'إضافة حملة جديدة'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>اسم الحملة</Label><Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
              <div className="space-y-2"><Label>نوع الحملة</Label><Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="حج">حج</SelectItem><SelectItem value="عمرة">عمرة</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2"><Label>تاريخ البدء</Label><Input type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})}/></div>
              <div className="space-y-2"><Label>تاريخ الانتهاء</Label><Input type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})}/></div>
              <div className="space-y-2"><Label>إجمالي المقاعد</Label><Input type="number" value={formData.total_seats} onChange={e => setFormData({...formData, total_seats: e.target.value})}/></div>
            </div>
            <div className="space-y-2">
              <Label>الباقات المخصصة للحملة</Label>
              <div className="grid grid-cols-2 gap-2 border p-3 rounded-md max-h-32 overflow-y-auto">
                {availablePackages.map((pkg) => (<div key={pkg.id} className="flex items-center space-x-2 space-x-reverse"><Checkbox id={`pkg-${pkg.id}`} checked={formData.package_ids.includes(pkg.id)} onCheckedChange={c => handlePackageChange(pkg.id, c)} /><Label htmlFor={`pkg-${pkg.id}`} className="text-sm font-normal cursor-pointer">{pkg.name}</Label></div>))}
              </div>
            </div>
            <Textarea placeholder="وصف الحملة..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <div className="flex justify-end space-x-2 space-x-reverse"><Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button><Button onClick={handleSaveCampaign}>{editingCampaign ? 'حفظ التعديلات' : 'إضافة الحملة'}</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {campaigns.map((c) => (
          <Card key={c.id}>
            <CardHeader>
              <div className="flex justify-between"><CardTitle className="text-xl">{c.name}</CardTitle><Badge>{c.type}</Badge></div>
              <div className="flex items-center text-sm text-gray-600"><Calendar className="w-4 h-4 ml-1" /><span>{c.start_date} إلى {c.end_date}</span></div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div><div className="text-2xl font-bold">{c.total_seats}</div><div className="text-xs">الإجمالي</div></div>
                <div><div className="text-2xl font-bold text-green-600">{c.booked_seats}</div><div className="text-xs">محجوز</div></div>
                <div><div className="text-2xl font-bold text-orange-600">{c.total_seats - c.booked_seats}</div><div className="text-xs">متاح</div></div>
              </div>
              <div>
                <div className="flex justify-between text-sm"><span>نسبة الإشغال</span><span>{getOccupancyPercentage(c)}%</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-blue-600 h-2 rounded-full" style={{ width: `${getOccupancyPercentage(c)}%` }}></div></div>
              </div>
              <div><h4 className="font-semibold text-sm mb-2">الباقات المتاحة:</h4><div className="flex flex-wrap gap-1">{c.packages.map(p => <Badge key={p.id} variant="outline">{p.name}</Badge>)}</div></div>
              <div className="flex justify-between items-center">
                <Badge>{getStatusDisplay(c.status)}</Badge>
                <div className="flex space-x-2 space-x-reverse">
                  <Button variant="outline" size="sm" onClick={() => handleOpenDialog(c)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleDeleteCampaign(c.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* --- [تمت الإضافة] عرض الحملات في جدول --- */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse"><MapPin className="h-5 w-5" /><span>جدول ملخص الحملات</span></CardTitle>
          <CardDescription>جميع الحملات المتاحة حالياً والمستقبلية</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم الحملة</TableHead>
                <TableHead>التواريخ</TableHead>
                <TableHead>إشغال المقاعد</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.length > 0 ? campaigns.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-sm text-gray-500">{c.type}</div>
                  </TableCell>
                  <TableCell>{c.start_date} - {c.end_date}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Users className="h-4 w-4" />
                      <span>{c.booked_seats} / {c.total_seats}</span>
                      <span className="text-xs text-gray-500">({getOccupancyPercentage(c)}%)</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge>{getStatusDisplay(c.status)}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleOpenDialog(c)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteCampaign(c.id)} className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={5} className="text-center">لا توجد حملات لعرضها.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default Campaigns;