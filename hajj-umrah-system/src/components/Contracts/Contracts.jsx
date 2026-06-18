import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Plus, Edit, Trash2, Eye, Printer, Search } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api';

const Contracts = () => {
  const [contracts, setContracts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [allPackages, setAllPackages] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);
  const [formData, setFormData] = useState({
    customer_id: '', campaign_id: '', package_id: '', total_amount: '',
    visa_issue_date: '', visa_duration_days: '', status: 'active'
  });
  const [editingContract, setEditingContract] = useState(null);
  const [viewingContract, setViewingContract] = useState(null);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const printableContentRef = useRef();

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [contractsRes, customersRes, campaignsRes, packagesRes] = await Promise.all([
          apiService.getContracts(), apiService.getCustomers(),
          apiService.getCampaigns(), apiService.getPackages(),
        ]);
        setContracts(contractsRes.contracts || []);
        setCustomers(customersRes.customers || []);
        setCampaigns(campaignsRes.campaigns || []);
        setAllPackages(packagesRes.packages || []);
      } catch (error) {
        toast.error("فشل في تحميل البيانات الأساسية: " + error.message);
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (formData.campaign_id) {
      const selectedCampaign = campaigns.find(c => c.id === Number(formData.campaign_id));
      if (selectedCampaign) {
        const campaignPackageIds = selectedCampaign.packages.map(p => p.id);
        setFilteredPackages(allPackages.filter(p => campaignPackageIds.includes(p.id)));
      }
    } else {
      setFilteredPackages([]);
    }
    if (!editingContract) {
      setFormData(prev => ({ ...prev, package_id: '', total_amount: '' }));
    }
  }, [formData.campaign_id, campaigns, allPackages, editingContract]);

  useEffect(() => {
    if (formData.package_id && !editingContract) {
      const selectedPackage = allPackages.find(p => p.id === Number(formData.package_id));
      if (selectedPackage) {
        setFormData(prev => ({ ...prev, total_amount: selectedPackage.total_price, currency_id: selectedPackage.currency.id }));
      }
    }
  }, [formData.package_id, allPackages, editingContract]);

  const resetForm = () => {
    setFormData({ customer_id: '', campaign_id: '', package_id: '', total_amount: '', visa_issue_date: '', visa_duration_days: '', status: 'active' });
    setEditingContract(null);
  };

  const handleOpenFormDialog = (contract = null) => {
    if (contract) {
      setEditingContract(contract);
      setFormData({
        customer_id: String(contract.customer?.id),
        campaign_id: String(contract.campaign?.id),
        package_id: String(contract.package?.id),
        total_amount: contract.total_amount,
        visa_issue_date: contract.visa_issue_date || '',
        visa_duration_days: contract.visa_duration_days || '',
        status: contract.status
      });
    } else {
      resetForm();
    }
    setIsFormDialogOpen(true);
  };

  const handleOpenViewDialog = (contract) => {
    setViewingContract(contract);
    setIsViewDialogOpen(true);
  };

  const handleSaveContract = async () => {
    if (!formData.customer_id || !formData.campaign_id || !formData.package_id) {
      toast.error("الرجاء اختيار العميل والحملة والباقة.");
      return;
    }
    try {
      if (editingContract) {
        const updatePayload = {
          status: formData.status,
          visa_issue_date: formData.visa_issue_date,
          visa_duration_days: formData.visa_duration_days,
        };
        await apiService.updateContract(editingContract.id, updatePayload);
        toast.success("تم تحديث العقد بنجاح!");
      } else {
        await apiService.createContract(formData);
        toast.success("تم إنشاء العقد بنجاح!");
      }
      const res = await apiService.getContracts();
      setContracts(res.contracts || []);
      setIsFormDialogOpen(false);
    } catch (error) {
      toast.error("فشل حفظ العقد: " + error.message);
    }
  };

  const handleDeleteContract = async (contractId) => {
    if (confirm("هل أنت متأكد من حذف هذا العقد؟")) {
      try {
        await apiService.deleteContract(contractId);
        toast.success("تم حذف العقد بنجاح.");
        setContracts(prev => prev.filter(c => c.id !== contractId));
      } catch (error) {
        toast.error("فشل حذف العقد: " + error.message);
      }
    }
  };

  const handlePrint = () => {
    const content = printableContentRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    const styles = Array.from(document.styleSheets).map(s => s.href ? `<link rel="stylesheet" href="${s.href}">` : `<style>${Array.from(s.cssRules).map(r => r.cssText).join('')}</style>`).join('\n');
    printWindow.document.write(`<html><head><title>طباعة العقد</title>${styles}<style>body{direction:rtl;margin:2rem;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.no-print{display:none!important;}</style></head><body>${content}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
  };

  const getStatusText = (status) => ({ active: 'نشط', completed: 'مكتمل', cancelled: 'ملغي' }[status] || status);
  const filteredContracts = contracts.filter(c => c.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.contract_number.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalValue = contracts.reduce((sum, c) => sum + c.total_amount, 0);
  const pendingAmount = contracts.reduce((sum, c) => sum + c.remaining_amount, 0);
  const defaultCurrencySymbol = allPackages.find(p => p.currency?.is_default)?.currency?.symbol || '$';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold">إدارة العقود</h1><p className="text-gray-600">إنشاء وإدارة عقود الحجاج والمعتمرين</p></div>
        <Button onClick={() => handleOpenFormDialog()} className="flex items-center space-x-2 space-x-reverse"><Plus className="h-4 w-4" /><span>إنشاء عقد جديد</span></Button>
      </div>

      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingContract ? 'تعديل العقد' : 'إنشاء عقد جديد'}</DialogTitle>
            <DialogDescription>أدخل البيانات المطلوبة لحفظ العقد.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 p-2">
            <div className="space-y-2"><Label>العميل</Label><Select value={formData.customer_id} onValueChange={v => setFormData({...formData, customer_id: v})} disabled={!!editingContract}><SelectTrigger><SelectValue placeholder="ابحث عن عميل..."/></SelectTrigger><SelectContent>{customers.map(c => <SelectItem key={c.id} value={String(c.id)}>{`${c.name} - ${c.phone}`}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>الحملة</Label><Select value={formData.campaign_id} onValueChange={v => setFormData({...formData, campaign_id: v})} disabled={!!editingContract}><SelectTrigger><SelectValue placeholder="اختر الحملة"/></SelectTrigger><SelectContent>{campaigns.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>الباقة</Label><Select value={formData.package_id} onValueChange={v => setFormData({...formData, package_id: v})} disabled={!formData.campaign_id || !!editingContract}><SelectTrigger><SelectValue placeholder="اختر الباقة"/></SelectTrigger><SelectContent>{filteredPackages.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>المبلغ الإجمالي</Label><Input readOnly value={formData.total_amount ? `${formData.total_amount} ${allPackages.find(p=>p.id === Number(formData.package_id))?.currency.symbol || ''}` : ''} className="font-bold bg-gray-100" /></div>
            <div className="border-t pt-4 space-y-4">
              <h3 className="text-sm font-semibold">بيانات إضافية</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2"><Label>تاريخ إصدار التأشيرة</Label><Input type="date" value={formData.visa_issue_date} onChange={e => setFormData({...formData, visa_issue_date: e.target.value})} /></div>
                <div className="space-y-2"><Label>مدة التأشيرة (أيام)</Label><Input type="number" placeholder="90" value={formData.visa_duration_days} onChange={e => setFormData({...formData, visa_duration_days: e.target.value})} /></div>
                {editingContract && <div className="space-y-2"><Label>حالة العقد</Label><Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="active">نشط</SelectItem><SelectItem value="completed">مكتمل</SelectItem><SelectItem value="cancelled">ملغي</SelectItem></SelectContent></Select></div>}
              </div>
            </div>
            <div className="flex justify-end pt-4"><Button onClick={handleSaveContract}>{editingContract ? 'حفظ التعديلات' : 'إنشاء العقد'}</Button></div>
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        {/* الخطوة 1: تقييد ارتفاع النافذة وتطبيق Flexbox */}
        <DialogContent className="max-w-3xl h-[90vh] flex flex-col p-0">
          
          {/* ========== الرأس (Header) ========== */}
          {/* flex-shrink-0 تمنعه من الانكماش */}
          <DialogHeader className="p-6 pb-4 flex-shrink-0">
            <DialogTitle className="text-center text-2xl font-bold">
              تفاصيل العقد رقم: {viewingContract?.contract_number}
            </DialogTitle>
          </DialogHeader>

          {/* ========== المحتوى القابل للتمرير (Body) ========== */}
          {/* الخطوة 2: جعل هذه المنطقة تكبر وتأخذ المساحة المتاحة وتضيف شريط تمرير عند الحاجة */}
          <div className="flex-grow overflow-y-auto px-6">
            <div ref={printableContentRef} className="space-y-6 text-sm">
              <div className="border p-4 rounded-lg space-y-2">
                <h3 className="font-semibold text-base mb-2">بيانات العميل</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <p><span className="font-semibold">الاسم:</span> {viewingContract?.customer?.name}</p>
                  <p><span className="font-semibold">الهاتف:</span> {viewingContract?.customer?.phone}</p>
                  <p><span className="font-semibold">رقم الهوية:</span> {viewingContract?.customer?.national_id || '---'}</p>
                  <p><span className="font-semibold">جواز السفر:</span> {viewingContract?.customer?.passport_number || '---'}</p>
                </div>
              </div>
              <div className="border p-4 rounded-lg space-y-2">
                <h3 className="font-semibold text-base mb-2">تفاصيل الرحلة</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <p><span className="font-semibold">الحملة:</span> {viewingContract?.campaign?.name}</p>
                  <p><span className="font-semibold">الباقة:</span> {viewingContract?.package?.name}</p>
                  <p><span className="font-semibold">تاريخ العقد:</span> {viewingContract?.contract_date}</p>
                  <p><span className="font-semibold">حالة العقد:</span> <Badge>{getStatusText(viewingContract?.status)}</Badge></p>
                </div>
              </div>
              <div className="border p-4 rounded-lg">
                <h3 className="font-semibold text-base mb-2">التفاصيل المالية</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div><h4 className="font-semibold">الإجمالي</h4><p className="font-bold text-lg">{viewingContract?.total_amount} {viewingContract?.currency?.symbol}</p></div>
                  <div className="text-green-600"><h4 className="font-semibold">المدفوع</h4><p className="font-bold text-lg">{viewingContract?.paid_amount} {viewingContract?.currency?.symbol}</p></div>
                  <div className="text-red-600"><h4 className="font-semibold">المتبقي</h4><p className="font-bold text-lg">{viewingContract?.remaining_amount} {viewingContract?.currency?.symbol}</p></div>
                </div>
              </div>
              <div className="border p-4 rounded-lg">
                <h3 className="font-semibold text-base mb-2">بيانات التأشيرة</h3>
                <p><span className="font-semibold">تاريخ الإصدار:</span> {viewingContract?.visa_issue_date || 'لم يحدد'}</p>
                <p><span className="font-semibold">مدة الصلاحية:</span> {viewingContract?.visa_duration_days ? `${viewingContract.visa_duration_days} يوم` : 'لم تحدد'}</p>
              </div>
            </div>
          </div>
          
          {/* ========== الذيل (Footer) ========== */}
          {/* الخطوة 3: جعل الذيل ثابتاً في الأسفل */}
          <div className="flex justify-end p-6 pt-4 flex-shrink-0 border-t no-print">
            <Button variant="outline" onClick={handlePrint}><Printer className="h-4 w-4 ml-2"/>طباعة</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card><CardContent className="pt-6"><div className="relative"><Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" /><Input placeholder="البحث برقم العقد أو اسم العميل..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-10" /></div></CardContent></Card>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 text-center"><div className="text-2xl font-bold">{contracts.length}</div><p className="text-sm text-gray-500">إجمالي العقود</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><div className="text-2xl font-bold text-green-600">{contracts.filter(c => c.status === 'active').length}</div><p className="text-sm text-gray-500">عقود نشطة</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><div className="text-2xl font-bold text-purple-600">{defaultCurrencySymbol}{totalValue.toLocaleString()}</div><p className="text-sm text-gray-500">إجمالي قيمة العقود</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><div className="text-2xl font-bold text-red-600">{defaultCurrencySymbol}{pendingAmount.toLocaleString()}</div><p className="text-sm text-gray-500">المبالغ المتبقية</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>قائمة العقود</CardTitle><CardDescription>جميع العقود المسجلة في النظام.</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>رقم العقد</TableHead>
              <TableHead>العميل</TableHead>
              <TableHead>الباقة</TableHead>
              <TableHead>الإجمالي</TableHead>
              <TableHead>المتبقي</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filteredContracts.length > 0 ? filteredContracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">{contract.contract_number}</TableCell>
                  <TableCell>{contract.customer?.name}</TableCell>
                  <TableCell className="text-xs text-gray-500">{contract.package?.name}</TableCell>
                  <TableCell>{contract.total_amount} {contract.currency?.symbol}</TableCell>
                  <TableCell className="text-red-600 font-medium">{contract.remaining_amount} {contract.currency?.symbol}</TableCell>
                  <TableCell><Badge>{getStatusText(contract.status)}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <Button variant="outline" size="sm" onClick={() => handleOpenViewDialog(contract)}><Eye className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => handleOpenFormDialog(contract)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleDeleteContract(contract.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={7} className="text-center">لا توجد عقود لعرضها.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default Contracts;

