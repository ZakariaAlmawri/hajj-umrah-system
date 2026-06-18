import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Send, Plus, Edit, Trash2, Search, Eye, Loader2, TrendingDown, FileText, CalendarDays } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api';

const PaymentVouchers = () => {
  // --- ١. تعريف الحالات (States) ---
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // حالات لتخزين قوائم البيانات الأساسية
  const [currencies, setCurrencies] = useState([]);
  const [cashBoxes, setCashBoxes] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  
  // حالات جديدة للمستفيدين
  const [expenses, setExpenses] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  // حالات للتحكم في النوافذ المنبثقة (Dialogs)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [viewingVoucher, setViewingVoucher] = useState(null);

  // حالة السند الحالي (للإنشاء والتعديل) وحالة نوع المستفيد
  const [currentVoucher, setCurrentVoucher] = useState({});
  const [beneficiaryType, setBeneficiaryType] = useState('');
  
  // --- [إضافة] إعادة إضافة حالات سعر الصرف ---
  const [isExchangeRateVisible, setIsExchangeRateVisible] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(1);
  const [equivalentAmount, setEquivalentAmount] = useState(0);
  
  const [searchTerm, setSearchTerm] = useState('');
  const defaultCurrency = useMemo(() => currencies.find(c => c.is_default), [currencies]);

  // --- ٢. دوال مساعدة ودورات الحياة (Effects) ---

  const resetForm = () => {
    setCurrentVoucher({
      amount: '', currency_id: '', payment_method: '', description: '',
      cash_box_id: '', bank_account_id: '',
      beneficiary: '', customer_id: '', agent_id: '', supplier_id: '', expense_id: ''
    });
    setBeneficiaryType('');
    setIsExchangeRateVisible(false);
    setExchangeRate(1);
    setEquivalentAmount(0);
  };

  const refreshAccountBalances = async () => {
    try {
      const [cashBoxesData, banksData] = await Promise.all([apiService.getCashBoxes(), apiService.getBanks()]);
      setCashBoxes(cashBoxesData.cash_boxes || []);
      setBankAccounts(banksData.banks || []);
    } catch (error) { toast.error("فشل تحديث أرصدة الحسابات."); }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [paymentsData, currenciesData, cashBoxesData, banksData, expensesData, customersData, agentsData, suppliersData] = await Promise.all([
          apiService.getPaymentVouchers(), apiService.getCurrencies(), apiService.getCashBoxes(), apiService.getBanks(),
          apiService.getExpenses(), apiService.getCustomers(), apiService.getAgents(), apiService.getSuppliers()
        ]);
        setPayments(paymentsData || []);
        setCurrencies(currenciesData.currencies || []);
        setCashBoxes(cashBoxesData.cash_boxes || []);
        setBankAccounts(banksData.banks || []);
        setExpenses(expensesData.expenses || []);
        setCustomers(customersData.customers || []);
        setAgents(agentsData || []);
        setSuppliers(suppliersData || []);
      } catch (error) { toast.error(`فشل تحميل البيانات: ${error.message}`); } 
      finally { setIsLoading(false); }
    };
    fetchData();
  }, []);

  // --- [إضافة] useEffect موحد لحساب سعر الصرف للإنشاء والتعديل ---
  useEffect(() => {
    if (!currentVoucher || !currentVoucher.currency_id || !defaultCurrency) {
      setIsExchangeRateVisible(false);
      return;
    }
    const selectedCurrency = currencies.find(c => c.id.toString() === currentVoucher.currency_id.toString());
    
    if (selectedCurrency && !selectedCurrency.is_default) {
      setIsExchangeRateVisible(true);
      const rate = selectedCurrency.exchange_rate || 1;
      setExchangeRate(rate);
      setEquivalentAmount((parseFloat(currentVoucher.amount) || 0) * rate);
    } else {
      setIsExchangeRateVisible(false);
      setExchangeRate(1);
      setEquivalentAmount(parseFloat(currentVoucher.amount) || 0);
    }
  }, [currentVoucher.amount, currentVoucher.currency_id, currencies, defaultCurrency]);

  // --- ٣. دوال التعامل مع العمليات (CRUD) ---
  const handleCreate = async () => {
    const isBeneficiarySelected = beneficiaryType && ((beneficiaryType === 'customer' && currentVoucher.customer_id) || (beneficiaryType === 'agent' && currentVoucher.agent_id) || (beneficiaryType === 'supplier' && currentVoucher.supplier_id) || (beneficiaryType === 'expense' && currentVoucher.expense_id) || (beneficiaryType === 'other' && currentVoucher.beneficiary));
    if (!isBeneficiarySelected || !currentVoucher.amount || !currentVoucher.currency_id || !currentVoucher.payment_method || (!currentVoucher.cash_box_id && !currentVoucher.bank_account_id)) {
      return toast.error('يرجى ملء جميع الحقول المطلوبة بشكل صحيح.');
    }
    const promise = apiService.createPaymentVoucher(currentVoucher);
    toast.promise(promise, {
      loading: 'جاري إصدار السند...',
      success: (newVoucher) => {
        setPayments(prev => [newVoucher, ...prev].sort((a,b) => new Date(b.date) - new Date(a.date)));
        setIsCreateDialogOpen(false);
        resetForm();
        refreshAccountBalances();
        return 'تم إصدار سند الصرف بنجاح!';
      },
      error: (err) => `فشل إصدار السند: ${err.message}`,
    });
  };

  const handleUpdate = async () => {
    if (!currentVoucher) return;
    const promise = apiService.updatePaymentVoucher(currentVoucher.id, currentVoucher);
    toast.promise(promise, {
      loading: 'جاري تحديث السند...',
      success: (updatedVoucher) => {
        setPayments(prev => prev.map(p => p.id === updatedVoucher.id ? updatedVoucher : p));
        setIsEditDialogOpen(false);
        resetForm();
        refreshAccountBalances();
        return 'تم تحديث السند بنجاح!';
      },
      error: (err) => `فشل التحديث: ${err.message}`,
    });
  };
  
  const handleDelete = (paymentId) => {
    toast('هل أنت متأكد؟ سيتم إعادة المبلغ إلى الحساب.', {
      action: { label: 'تأكيد الحذف', onClick: async () => {
        const promise = apiService.deletePaymentVoucher(paymentId);
        toast.promise(promise, {
          loading: 'جاري الحذف...',
          success: () => {
            setPayments(prev => prev.filter(p => p.id !== paymentId));
            refreshAccountBalances();
            return 'تم حذف سند الصرف بنجاح!';
          },
          error: (err) => `فشل الحذف: ${err.message}`
        });
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  const openCreateDialog = () => { resetForm(); setIsCreateDialogOpen(true); };
  
  const openEditDialog = (voucher) => {
    let type = 'other';
    if (voucher.customer_id) type = 'customer';
    else if (voucher.agent_id) type = 'agent';
    else if (voucher.supplier_id) type = 'supplier';
    else if (voucher.expense_id) type = 'expense';
    
    setBeneficiaryType(type);
    setCurrentVoucher({ ...voucher, beneficiary: type === 'other' ? voucher.beneficiary : '' });
    setIsEditDialogOpen(true);
  };

  // --- ٤. حسابات وعرض البيانات ---
  const filteredPayments = payments.filter(p => p.beneficiary.toLowerCase().includes(searchTerm.toLowerCase()) || p.payment_number.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalPaidInDefaultCurrency = useMemo(() => {
    if (!defaultCurrency) return 0;
    return payments.reduce((sum, payment) => {
      const currency = currencies.find(c => c.code === payment.currency);
      const rate = currency ? currency.exchange_rate : 1;
      return sum + (payment.amount * rate);
    }, 0);
  }, [payments, currencies, defaultCurrency]);
  const paymentsToday = payments.filter(p => p.date === new Date().toISOString().split('T')[0]).length;

  if (isLoading) return <div className="flex justify-center items-center h-screen"><Loader2 className="h-16 w-16 animate-spin" /></div>;
  
  // --- ٥. واجهة المستخدم (JSX) ---
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold">سندات الصرف</h1><p className="text-muted-foreground">إدارة وإصدار سندات صرف المدفوعات</p></div>
        <Button onClick={openCreateDialog}><Plus className="ml-2 h-4 w-4" />إصدار سند صرف</Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6 flex items-center justify-between"><div><div className="text-2xl font-bold text-red-600">{totalPaidInDefaultCurrency.toLocaleString(undefined, {minimumFractionDigits: 2})} {defaultCurrency?.symbol}</div><p className="text-sm text-gray-500">إجمالي المصروفات</p></div><TrendingDown className="h-8 w-8 text-red-500" /></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center justify-between"><div><div className="text-2xl font-bold text-blue-600">{payments.length}</div><p className="text-sm text-gray-500">عدد السندات</p></div><FileText className="h-8 w-8 text-blue-500" /></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center justify-between"><div><div className="text-2xl font-bold text-purple-600">{paymentsToday}</div><p className="text-sm text-gray-500">سندات اليوم</p></div><CalendarDays className="h-8 w-8 text-purple-500" /></CardContent></Card>
      </div>
      
      <Card>
        <CardHeader><CardTitle>قائمة سندات الصرف</CardTitle></CardHeader>
        <CardContent>
          <div className="relative mb-4"><Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input placeholder="البحث برقم السند أو اسم المستفيد..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-10" /></div>
          <Table>
            <TableHeader><TableRow><TableHead>رقم السند</TableHead><TableHead>المستفيد</TableHead><TableHead>المبلغ</TableHead><TableHead>الحساب</TableHead><TableHead>التاريخ</TableHead><TableHead className="text-right">الإجراءات</TableHead></TableRow></TableHeader>
            <TableBody>
              {filteredPayments.length > 0 ? filteredPayments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.payment_number}</TableCell><TableCell>{p.beneficiary}</TableCell>
                  <TableCell className="text-red-600 font-semibold">{p.amount.toLocaleString()} {p.currency}</TableCell>
                  <TableCell>{p.account}</TableCell><TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setViewingVoucher(p); setIsViewDialogOpen(true); }}><Eye className="h-4 w-4" /></Button>
                    <Button variant="outline" size="sm" onClick={() => openEditDialog(p)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={6} className="text-center">لا توجد سندات صرف لعرضها.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isCreateDialogOpen || isEditDialogOpen} onOpenChange={isCreateDialogOpen ? setIsCreateDialogOpen : setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isCreateDialogOpen ? 'إصدار سند صرف جديد' : `تعديل سند صرف: ${currentVoucher?.payment_number}`}</DialogTitle>
            <DialogDescription>أدخل بيانات السند ليتم إصداره وخصم المبلغ من الحساب.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-6 pl-2">
            <div className="p-4 border rounded-md space-y-4">
              <div className="space-y-2"><Label>١. اختر نوع المستفيد</Label><Select value={beneficiaryType} onValueChange={(value) => {setBeneficiaryType(value); setCurrentVoucher(prev => ({...prev, beneficiary: '', customer_id: '', agent_id: '', supplier_id: '', expense_id: ''}));}}><SelectTrigger><SelectValue placeholder="اختر نوع المستفيد..." /></SelectTrigger><SelectContent><SelectItem value="customer">عميل</SelectItem><SelectItem value="agent">وكيل</SelectItem><SelectItem value="supplier">مورد</SelectItem><SelectItem value="expense">مصروف</SelectItem><SelectItem value="other">آخر (إدخال يدوي)</SelectItem></SelectContent></Select></div>
              {beneficiaryType === 'customer' && <div className="space-y-2 animate-in fade-in-50"><Label>٢. اختر العميل</Label><Select value={currentVoucher.customer_id || ''} onValueChange={v => setCurrentVoucher(p => ({...p, customer_id: v}))}><SelectTrigger><SelectValue placeholder="اختر من قائمة العملاء..." /></SelectTrigger><SelectContent>{customers.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}</SelectContent></Select></div>}
              {beneficiaryType === 'agent' && <div className="space-y-2 animate-in fade-in-50"><Label>٢. اختر الوكيل</Label><Select value={currentVoucher.agent_id || ''} onValueChange={v => setCurrentVoucher(p => ({...p, agent_id: v}))}><SelectTrigger><SelectValue placeholder="اختر من قائمة الوكلاء..." /></SelectTrigger><SelectContent>{agents.map(a => <SelectItem key={a.id} value={a.id.toString()}>{a.name}</SelectItem>)}</SelectContent></Select></div>}
              {beneficiaryType === 'supplier' && <div className="space-y-2 animate-in fade-in-50"><Label>٢. اختر المورد</Label><Select value={currentVoucher.supplier_id || ''} onValueChange={v => setCurrentVoucher(p => ({...p, supplier_id: v}))}><SelectTrigger><SelectValue placeholder="اختر من قائمة الموردين..." /></SelectTrigger><SelectContent>{suppliers.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent></Select></div>}
              {beneficiaryType === 'expense' && <div className="space-y-2 animate-in fade-in-50"><Label>٢. اختر المصروف</Label><Select value={currentVoucher.expense_id || ''} onValueChange={v => setCurrentVoucher(p => ({...p, expense_id: v}))}><SelectTrigger><SelectValue placeholder="اربط السند بمصروف..." /></SelectTrigger><SelectContent>{expenses.map(e => <SelectItem key={e.id} value={e.id.toString()}>{e.name}</SelectItem>)}</SelectContent></Select></div>}
              {beneficiaryType === 'other' && <div className="space-y-2 animate-in fade-in-50"><Label>٢. أدخل اسم المستفيد</Label><Input value={currentVoucher.beneficiary || ''} onChange={e => setCurrentVoucher(p => ({...p, beneficiary: e.target.value}))} /></div>}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>المبلغ</Label><Input type="number" value={currentVoucher.amount || ''} onChange={(e) => setCurrentVoucher({...currentVoucher, amount: e.target.value})} /></div>
              <div className="space-y-2"><Label>العملة</Label><Select value={currentVoucher.currency_id?.toString() || ''} onValueChange={(v) => setCurrentVoucher({...currentVoucher, currency_id: v})}><SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger><SelectContent>{currencies.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}</SelectContent></Select></div>
            </div>

            {/* --- [إضافة] إعادة إضافة واجهة سعر الصرف --- */}
            {isExchangeRateVisible && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in-50">
                <div className="space-y-2"><Label>سعر الصرف مقابل {defaultCurrency?.code}</Label><Input type="number" value={exchangeRate} onChange={e => setExchangeRate(parseFloat(e.target.value))} /></div>
                <div className="space-y-2"><Label className="text-gray-500">المبلغ المعادل ({defaultCurrency?.code})</Label><div className="font-bold text-blue-600 p-2 bg-blue-50 dark:bg-blue-900/50 rounded-md h-10 flex items-center">{equivalentAmount.toLocaleString(undefined, {minimumFractionDigits: 2})} {defaultCurrency?.symbol}</div></div>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>طريقة الدفع</Label><Select value={currentVoucher.payment_method || ''} onValueChange={(v) => setCurrentVoucher({...currentVoucher, payment_method: v, cash_box_id: '', bank_account_id: ''})}><SelectTrigger><SelectValue placeholder="اختر الطريقة" /></SelectTrigger><SelectContent>{['نقداً', 'تحويل بنكي', 'شيك'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div>
              {currentVoucher.payment_method === 'نقداً' && <div className="space-y-2 animate-in fade-in-50"><Label>الصندوق</Label><Select value={currentVoucher.cash_box_id?.toString() || ''} onValueChange={(v) => setCurrentVoucher({...currentVoucher, cash_box_id: v, bank_account_id: ''})}><SelectTrigger><SelectValue placeholder="اختر الصندوق" /></SelectTrigger><SelectContent>{cashBoxes.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} ({c.balance.toLocaleString()} {c.currency_code})</SelectItem>)}</SelectContent></Select></div>}
              {currentVoucher.payment_method && currentVoucher.payment_method !== 'نقداً' && <div className="space-y-2 animate-in fade-in-50"><Label>الحساب البنكي</Label><Select value={currentVoucher.bank_account_id?.toString() || ''} onValueChange={(v) => setCurrentVoucher({...currentVoucher, bank_account_id: v, cash_box_id: ''})}><SelectTrigger><SelectValue placeholder="اختر البنك" /></SelectTrigger><SelectContent>{bankAccounts.map(b => <SelectItem key={b.id} value={b.id.toString()}>{b.name} ({b.balance.toLocaleString()} {b.currency_code})</SelectItem>)}</SelectContent></Select></div>}
            </div>
            <div className="space-y-2"><Label>البيان</Label><Textarea value={currentVoucher.description || ''} onChange={(e) => setCurrentVoucher({...currentVoucher, description: e.target.value})} /></div>
            <div className="flex justify-end pt-4 gap-2"><Button variant="outline" onClick={() => isCreateDialogOpen ? setIsCreateDialogOpen(false) : setIsEditDialogOpen(false)}>إلغاء</Button><Button onClick={isCreateDialogOpen ? handleCreate : handleUpdate}>{isCreateDialogOpen ? 'إصدار السند' : 'حفظ التعديلات'}</Button></div>
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
         <DialogContent className="max-w-xl">
           <DialogHeader><DialogTitle>تفاصيل سند الصرف: {viewingVoucher?.payment_number}</DialogTitle><DialogDescription>عرض تفصيلي لبيانات سند الصرف.</DialogDescription></DialogHeader>
           {viewingVoucher && <div className="space-y-3 py-4 text-sm"><p><span className="font-semibold w-24 inline-block">المستفيد:</span> {viewingVoucher.beneficiary}</p><p><span className="font-semibold w-24 inline-block">المبلغ:</span> <span className="text-red-600 font-bold">{viewingVoucher.amount.toLocaleString()} {viewingVoucher.currency}</span></p><p><span className="font-semibold w-24 inline-block">الحساب:</span> {viewingVoucher.account} ({viewingVoucher.payment_method})</p><p><span className="font-semibold w-24 inline-block">التاريخ:</span> {new Date(viewingVoucher.date).toLocaleDateString()}</p><p><span className="font-semibold w-24 inline-block">البيان:</span> {viewingVoucher.description || 'لا يوجد'}</p><p><span className="font-semibold w-24 inline-block">صادر بواسطة:</span> {viewingVoucher.paid_by}</p><div className="flex justify-end pt-4 gap-2"><Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>إغلاق</Button></div></div>}
         </DialogContent>
      </Dialog>
    </div>
  );
}

export default PaymentVouchers;