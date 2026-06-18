import React, { useState, useEffect, useRef, useCallback } from 'react';

// استيراد المكونات المرئية والمكتبات اللازمة
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Receipt, Plus, Edit, Trash2, Printer, Search, DollarSign, Loader2, FileText, CalendarDays } from 'lucide-react';
import apiService from '../../utils/api'; // خدمة للتواصل مع الواجهة الخلفية (API)
import { useReactToPrint } from 'react-to-print'; // مكتبة للطباعة
import { Toaster, toast } from 'sonner'; // مكتبة لعرض التنبيهات

// ====================================================================
// ١. مكون طباعة السند (PrintReceipt)
// ====================================================================
// هذا المكون مسؤول عن تصميم شكل السند عند الطباعة
// تم تغليفه بـ React.forwardRef لتمرير المرجع (ref) له من المكون الأب
const PrintReceipt = React.forwardRef(({ receipt, companyInfo }, ref) => {
  if (!receipt) return null; // لا تعرض شيئاً إذا لم يكن هناك سند للطباعة

  const contract = receipt.contract;
  const customer = receipt.customer_details;

  // دالة لتحويل الأرقام إلى نصوص (للتفقيط)
  const numberToWordsArabic = (num) => {
    return `فقط ${num.toLocaleString()} لا غير`;
  };

  const receiptAmountInWords = numberToWordsArabic(receipt.amount);
  
  return (
    // إرفاق المرجع بالعنصر الرئيسي ليتمكن مكون الطباعة من الوصول إليه
    <div ref={ref} className="p-8 font-['Cairo']" dir="rtl">
      {/* رأس السند: يحتوي على معلومات الشركة والشعار */}
      <header className="flex justify-between items-center pb-4 border-b-2 border-black">
        <div className="text-right">
          <h1 className="text-2xl font-bold">{companyInfo?.name || 'اسم الشركة'}</h1>
          <p className="text-sm">{companyInfo?.address}</p>
          <p className="text-sm">هاتف: {companyInfo?.phone}</p>
        </div>
        <div>
          <img src={companyInfo?.logo_url || '/placeholder.png'} alt="Company Logo" className="h-20 w-20 object-contain"/>
        </div>
      </header>

      {/* محتوى السند */}
      <main>
        <h2 className="text-3xl font-bold text-center my-8 p-2 bg-gray-100">سند قبض</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-6">
          <div><p><span className="font-bold">رقم السند:</span> {receipt.receipt_number}</p></div>
          <div><p><span className="font-bold">التاريخ:</span> {new Date(receipt.date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</p></div>
          <div><p><span className="font-bold">استلمنا من السيد/السادة:</span> {customer?.name || receipt.customer}</p></div>
          {customer?.phone && <div><p><span className="font-bold">رقم الهاتف:</span> {customer.phone}</p></div>}
        </div>
        <div className="mb-6"><p><span className="font-bold">مبلغاً وقدره:</span> {receipt.amount.toLocaleString()} {receipt.currency_code} - <span className="italic">{receiptAmountInWords}</span></p></div>
        <div className="mb-6"><p><span className="font-bold">وذلك عن:</span> {receipt.description}</p></div>
        
        {/* عرض تفاصيل العقد إذا كان السند مرتبطاً بعقد */}
        {contract && (
           <div className="p-4 border rounded-lg bg-gray-50 mb-6">
             <h3 className="font-bold text-lg mb-2">تفاصيل العقد المرتبط</h3>
             <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
               <p><span className="font-semibold">رقم العقد:</span> {contract.contract_number}</p>
               <p><span className="font-semibold">تاريخ العقد:</span> {new Date(contract.start_date).toLocaleDateString('ar-EG')}</p>
               <p><span className="font-semibold">إجمالي العقد:</span> {contract.total_amount.toLocaleString()} {contract.currency.code}</p>
               <p className="text-red-600 font-bold"><span className="font-semibold">المتبقي على العقد (بعد السند):</span> {contract.remaining_amount.toLocaleString()} {contract.currency.code}</p>
             </div>
           </div>
        )}

        {/* جدول تفاصيل الدفع */}
        <div className="border-t border-b border-gray-300 py-4">
          <table className="w-full">
            <thead><tr className="bg-gray-100"><th className="p-2 text-right">طريقة الدفع</th><th className="p-2 text-right">المبلغ المستلم</th><th className="p-2 text-right">سعر الصرف</th><th className="p-2 text-right">المبلغ المعادل بعملة العقد</th></tr></thead>
            <tbody><tr><td className="p-2">{receipt.payment_method} ({receipt.account})</td><td className="p-2">{receipt.amount.toLocaleString()} {receipt.currency_code}</td><td className="p-2">{receipt.exchange_rate_at_payment > 1 ? receipt.exchange_rate_at_payment : '-'}</td><td className="p-2">{receipt.equivalent_amount ? `${receipt.equivalent_amount.toLocaleString()} ${contract?.currency.code || ''}` : '-'}</td></tr></tbody>
          </table>
        </div>
      </main>

      {/* تذييل السند: يحتوي على توقيع المستلم والختم */}
      <footer className="flex justify-around mt-24">
        <div className="text-center"><p className="font-bold">المستلم</p><p className="mt-12">.........................</p><p>الاسم: {receipt.received_by}</p></div>
        <div className="text-center"><p className="font-bold">الختم</p></div>
      </footer>
    </div>
  );
});

// ====================================================================
// ٢. المكون الرئيسي (ReceiptVouchers)
// ====================================================================
// هذا هو المكون الذي يعرض واجهة سندات القبض بالكامل
const ReceiptVouchers = () => {
  // -------------------------------------------
  // أ. تعريف الحالات (States)
  // -------------------------------------------
  // حالات لتخزين البيانات القادمة من الـ API
  const [receipts, setReceipts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [cashBoxes, setCashBoxes] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [companyInfo, setCompanyInfo] = useState(null);

  // حالات للتحكم في واجهة المستخدم
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); // لحقل البحث الرئيسي

  // حالات خاصة بنافذة إنشاء/تعديل السند
  const [customerSearch, setCustomerSearch] = useState('');
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [selectedCustomerContracts, setSelectedCustomerContracts] = useState([]);
  const [selectedContract, setSelectedContract] = useState(null);
  const [exchangeRate, setExchangeRate] = useState(1);
  const [isExchangeRateVisible, setIsExchangeRateVisible] = useState(false);
  const [paidAmountInput, setPaidAmountInput] = useState(''); 
  const [equivalentAmount, setEquivalentAmount] = useState(0); 

  // الحالة التي تحتفظ ببيانات السند الحالي (سواء جديد أو للتعديل)
  const [currentReceipt, setCurrentReceipt] = useState({
    id: null, customer_id: '', contract_id: '', amount: '', currency_id: '',
    payment_method: '', cash_box_id: '', bank_account_id: '', description: '',
    date: new Date().toISOString().split('T')[0],
  });
  
  // حالات خاصة بالطباعة
  const [receiptToPrint, setReceiptToPrint] = useState(null);
  const printComponentRef = useRef();

  // -------------------------------------------
  // ب. إعدادات الطباعة
  // -------------------------------------------
  const handleAfterPrint = useCallback(() => {
    setReceiptToPrint(null); // إخفاء مكون الطباعة بعد الانتهاء
    toast.success('تم إغلاق نافذة الطباعة.');
  }, []);

  const handlePrint = useReactToPrint({
    content: () => printComponentRef.current,
    onAfterPrint: handleAfterPrint,
    onPrintError: () => {
      toast.error('حدث خطأ أثناء محاولة الطباعة.');
      setReceiptToPrint(null);
    }
  });

  // دالة لجلب تفاصيل السند قبل طباعته
  const triggerPrint = async (receiptId) => {
    const toastId = toast.loading('جاري تحضير السند للطباعة...');
    try {
      const detailedReceipt = await apiService.getReceiptVoucher(receiptId);
      setReceiptToPrint(detailedReceipt); // تجهيز السند للطباعة
      toast.dismiss(toastId);
    } catch (err) {
      toast.error(`فشل تحميل تفاصيل السند: ${err.message}`, { id: toastId });
    }
  };

  // -------------------------------------------
  // ج. التأثيرات الجانبية (useEffect Hooks)
  // -------------------------------------------
  // تأثير لطباعة السند تلقائياً عندما يصبح جاهزاً
  useEffect(() => {
    if (receiptToPrint) {
      toast.success('السند جاهز، ستظهر نافذة الطباعة.');
      const timer = setTimeout(() => handlePrint(), 50); // تأخير بسيط لضمان عرض المكون
      return () => clearTimeout(timer);
    }
  }, [receiptToPrint, handlePrint]);

  // تأثير لجلب جميع البيانات الأساسية عند تحميل المكون لأول مرة
  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        const [
          receiptsData, customersData, contractsData, currenciesData, 
          cashBoxesData, bankAccountsData, companyInfoData
        ] = await Promise.all([
          apiService.getReceiptVouchers(), apiService.getCustomers(), apiService.getContracts(),
          apiService.getCurrencies(), apiService.getCashBoxes(),
          apiService.getBanks(), apiService.getCompanyInfo()
        ]);
        setReceipts(receiptsData || []);
        setCustomers(customersData.customers || []);
        setContracts(contractsData.contracts || []);
        setCurrencies(currenciesData.currencies || []);
        setCashBoxes(cashBoxesData.cash_boxes || []);
        setBankAccounts(bankAccountsData.banks || []);
        setCompanyInfo(companyInfoData);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error('فشل في تحميل البيانات الأساسية.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllData();
  }, []); // القوس الفارغ يعني أن هذا التأثير يعمل مرة واحدة فقط

  // تأثير لفلترة العملاء أثناء البحث في نافذة الإنشاء
  useEffect(() => {
    if (customerSearch.length > 1) {
      const handler = setTimeout(() => {
        setFilteredCustomers(
          customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()))
        );
      }, 300); // تأخير بسيط لتحسين الأداء
      return () => clearTimeout(handler);
    } else {
      setFilteredCustomers([]);
    }
  }, [customerSearch, customers]);

  // تأثير لحساب المبلغ المعادل تلقائياً عند تغيير عملة الدفع أو المبلغ
  useEffect(() => {
    if (!selectedContract) { 
      setIsExchangeRateVisible(false); 
      return; 
    }
    const contractCurrencyId = selectedContract.currency.id.toString();
    const paymentCurrencyId = currentReceipt.currency_id.toString();

    // إذا كانت عملة الدفع مختلفة عن عملة العقد، أظهر حقل سعر الصرف
    if (paymentCurrencyId && paymentCurrencyId !== contractCurrencyId) {
      setIsExchangeRateVisible(true);
      const selectedPaymentCurrency = currencies.find(c => c.id.toString() === paymentCurrencyId);
      const defaultRate = selectedPaymentCurrency?.exchange_rate || 1;
      if (exchangeRate === 1) { setExchangeRate(defaultRate); }
      const rateToUse = exchangeRate || defaultRate;
      if (rateToUse > 0) {
        setEquivalentAmount(parseFloat(paidAmountInput || 0) * parseFloat(rateToUse));
      }
    } else {
      setIsExchangeRateVisible(false);
      setExchangeRate(1);
      setEquivalentAmount(parseFloat(paidAmountInput || 0));
    }
  }, [selectedContract, currentReceipt.currency_id, paidAmountInput, exchangeRate, currencies]);

  // -------------------------------------------
  // د. الدوال المساعدة (Helper Functions)
  // -------------------------------------------
  // دالة لإعادة تعيين الحقول في نافذة الإنشاء إلى حالتها الابتدائية
  const resetForm = () => {
    setCurrentReceipt({
      id: null, customer_id: '', contract_id: '', amount: '', currency_id: '',
      payment_method: '', cash_box_id: '', bank_account_id: '', description: '',
      date: new Date().toISOString().split('T')[0],
    });
    setCustomerSearch('');
    setSelectedCustomerContracts([]);
    setSelectedContract(null);
    setExchangeRate(1);
    setIsExchangeRateVisible(false);
    setPaidAmountInput('');
    setEquivalentAmount(0);
  };
  
  // دالة لفتح نافذة الإنشاء أو التعديل
  const handleOpenDialog = (receipt = null) => {
    if (receipt) { // في حالة التعديل
      setIsEditMode(true);
      const customer = customers.find(c => c.id == receipt.customer_id);
      const contract = contracts.find(c => c.id == receipt.contract_id);
      
      setCustomerSearch(customer ? customer.name : '');
      setSelectedContract(contract || null);
       if (contract) {
        const customerContracts = contracts.filter(c => c.customer_id == receipt.customer_id);
        setSelectedCustomerContracts(customerContracts);
      } else {
        setSelectedCustomerContracts([]);
      }

      setCurrentReceipt({ 
        ...receipt,
        date: receipt.date.split('T')[0],
        currency_id: receipt.currency_id.toString(),
        contract_id: receipt.contract_id?.toString() || '',
        cash_box_id: receipt.cash_box_id?.toString() || '',
        bank_account_id: receipt.bank_account_id?.toString() || '',
      });
      setPaidAmountInput(receipt.amount);
      setExchangeRate(receipt.exchange_rate_at_payment || 1);

    } else { // في حالة الإنشاء
      setIsEditMode(false);
      resetForm();
    }
    setIsDialogOpen(true);
  };

  // دالة عند اختيار عميل من قائمة البحث
  const handleSelectCustomer = (customer) => {
    setCustomerSearch(customer.name);
    setCurrentReceipt({ ...currentReceipt, customer_id: customer.id, contract_id: '' });
    const customerContracts = contracts.filter(c => c.customer_id == customer.id);
    setSelectedCustomerContracts(customerContracts);
    setFilteredCustomers([]);
    setSelectedContract(null);
  };
  
  // دالة عند اختيار عقد من القائمة المنسدلة
  const handleSelectContract = (contractId) => {
      const contract = contracts.find(c => c.id == parseInt(contractId));
      if (contract) {
          setSelectedContract(contract);
          setCurrentReceipt(prev => ({
              ...prev,
              contract_id: contract.id,
              currency_id: contract.currency.id.toString(),
              description: `دفعة من العقد رقم ${contract.contract_number}`
          }));
          setPaidAmountInput('');
          setEquivalentAmount(0);
      }
  };

  // دالة عند ضغط زر حفظ السند (إنشاء أو تعديل)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSubmit = { 
        ...currentReceipt,
        amount: parseFloat(paidAmountInput),
        equivalent_amount: equivalentAmount,
        exchange_rate_at_payment: exchangeRate
    };
    
    // التحقق من صحة المدخلات
    if (dataToSubmit.amount <= 0) {
      toast.error("المبلغ يجب أن يكون أكبر من صفر.");
      return;
    }
    
    const originalRemaining = selectedContract?.remaining_amount || 0;
    const remainingAmountForValidation = isEditMode ? (originalRemaining + parseFloat(receipts.find(r => r.id === currentReceipt.id)?.amount || 0)) : originalRemaining;
    
    if (selectedContract && equivalentAmount > remainingAmountForValidation) {
      toast.error("المبلغ المعادل أكبر من المبلغ المتبقي في العقد!");
      return;
    }

    // إرسال البيانات إلى الـ API
    try {
      const promise = isEditMode 
        ? apiService.updateReceiptVoucher(dataToSubmit.id, dataToSubmit)
        : apiService.createReceiptVoucher(dataToSubmit);

      toast.promise(promise, {
        loading: 'جاري حفظ السند...',
        success: (result) => {
          if (isEditMode) {
            setReceipts(receipts.map(r => (r.id === dataToSubmit.id ? result : r)));
          } else {
            if (result.contract_id) {
              setContracts(contracts.map(c => c.id === result.contract_id ? result.contract : c));
            }
            setReceipts([result, ...receipts]);
          }
          setIsDialogOpen(false);
          resetForm();
          return `تم ${isEditMode ? 'تعديل' : 'إصدار'} السند بنجا!`;
        },
        error: (err) => `فشل حفظ السند: ${err.message}`,
      });
    } catch (error) {
      console.error("Caught in handleSubmit:", error);
    }
  };

  // دالة لحذف سند
  const handleDelete = async (receiptId) => {
    if (confirm('هل أنت متأكد من حذف هذا السند؟ هذه العملية لا يمكن التراجع عنها.')) {
      const promise = apiService.deleteReceiptVoucher(receiptId);
      toast.promise(promise, {
        loading: 'جاري حذف السند...',
        success: () => {
          setReceipts(receipts.filter(r => r.id !== receiptId));
          return 'تم حذف السند بنجاح.';
        },
        error: (err) => `فشل حذف السند: ${err.message}`,
      });
    }
  };
  
  // دالة لعرض شارة (Badge) مناسبة لحالة السند
  const getStatusBadge = (status) => {
    const styles = { confirmed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' };
    const text = { confirmed: 'مؤكد', cancelled: 'ملغي' };
    return <Badge className={styles[status] || 'bg-gray-100'}>{text[status] || status}</Badge>;
  };

  // -------------------------------------------
  // هـ. العرض (Render)
  // -------------------------------------------
  // فلترة السندات المعروضة بناءً على كلمة البحث
  const filteredReceipts = receipts.filter(receipt =>
    receipt.customer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receipt.receipt_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receipt.contract_number?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // حساب الإحصائيات لعرضها في البطاقات العلوية
  const totalAmount = receipts.reduce((sum, receipt) => sum + receipt.amount, 0);
  const todayDateString = new Date().toISOString().split('T')[0];
  const receiptsToday = receipts.filter(r => r.date.startsWith(todayDateString)).length;

  // عرض مؤشر التحميل أثناء جلب البيانات
  if (isLoading) {
    return ( <div className="flex justify-center items-center h-screen"><Loader2 className="h-16 w-16 animate-spin" /><p className="mr-4 text-lg">جاري تحميل البيانات...</p></div> );
  }

  // عرض الواجهة الرئيسية بعد اكتمال التحميل
  return (
    <div className="space-y-6" dir="rtl">
      <Toaster richColors position="top-center" />
      
      {/* رأس الصفحة: العنوان وزر الإنشاء */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">سندات القبض</h1>
        <Button onClick={() => handleOpenDialog()} className="flex items-center gap-2"><Plus className="h-4 w-4" /><span>إصدار سند قبض</span></Button>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6 flex items-center justify-between"><div><div className="text-2xl font-bold text-green-600">${totalAmount.toLocaleString()}</div><p className="text-sm text-gray-500">إجمالي المقبوضات</p></div><DollarSign className="h-8 w-8 text-green-500" /></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center justify-between"><div><div className="text-2xl font-bold text-blue-600">{receipts.length}</div><p className="text-sm text-gray-500">عدد السندات</p></div><FileText className="h-8 w-8 text-blue-500" /></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center justify-between"><div><div className="text-2xl font-bold text-purple-600">{receiptsToday}</div><p className="text-sm text-gray-500">سندات اليوم</p></div><CalendarDays className="h-8 w-8 text-purple-500" /></CardContent></Card>
      </div>

      {/* حقل البحث */}
      <Card><CardContent className="pt-6"><div className="relative"><Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><Input placeholder="البحث برقم السند، اسم العميل، أو رقم العقد..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-10" /></div></CardContent></Card>
      
      {/* جدول عرض السندات */}
      <Card>
        <CardHeader><CardTitle>قائمة سندات القبض</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>رقم السند</TableHead><TableHead>العميل</TableHead><TableHead>العقد</TableHead><TableHead>المبلغ</TableHead><TableHead>المتبقي بالعقد</TableHead><TableHead>طريقة الدفع</TableHead><TableHead>الحساب</TableHead><TableHead>التاريخ</TableHead><TableHead>الحالة</TableHead><TableHead>إجراءات</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredReceipts.length > 0 ? filteredReceipts.map((receipt) => {
                  const contract = receipt.contract_id ? contracts.find(c => c && c.id === receipt.contract_id) : null;
                  return (
                    <TableRow key={receipt.id}>
                      <TableCell className="font-medium">{receipt.receipt_number}</TableCell><TableCell>{receipt.customer}</TableCell><TableCell>{receipt.contract_number || '-'}</TableCell>
                      <TableCell className="text-green-600 font-semibold">{receipt.amount.toLocaleString()} {receipt.currency_code}</TableCell>
                      <TableCell className="text-red-600 font-semibold">{contract ? `${contract.remaining_amount.toLocaleString()} ${contract.currency?.code || ''}`: '-'}</TableCell>
                      <TableCell>{receipt.payment_method}</TableCell><TableCell>{receipt.account}</TableCell><TableCell>{new Date(receipt.date).toLocaleDateString()}</TableCell>
                      <TableCell>{getStatusBadge(receipt.status)}</TableCell>
                      <TableCell className="flex gap-2"><Button variant="outline" size="sm" onClick={() => triggerPrint(receipt.id)} title="طباعة"><Printer className="h-4 w-4" /></Button><Button variant="outline" size="sm" onClick={() => handleOpenDialog(receipt)} title="تعديل"><Edit className="h-4 w-4" /></Button><Button variant="destructive" size="sm" onClick={() => handleDelete(receipt.id)} title="حذف"><Trash2 className="h-4 w-4" /></Button></TableCell>
                    </TableRow>
                  )
                }) : ( <TableRow><TableCell colSpan={10} className="text-center">لا توجد سندات لعرضها.</TableCell></TableRow> )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      {/* نافذة إنشاء وتعديل السند (Dialog) */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>{isEditMode ? 'تعديل سند قبض' : 'إصدار سند قبض جديد'}</DialogTitle><DialogDescription>قم بتعبئة الحقول التالية لإصدار أو تعديل سند القبض.</DialogDescription></DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto pr-6 pl-2">
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              
              {/* قسم اختيار العميل والعقد */}
              <div className="p-4 border rounded-lg space-y-4">
                <div className="relative">
                  <Label htmlFor="customerName">1. ابحث واختر العميل</Label>
                  <Input id="customerName" value={customerSearch} onChange={(e)=> setCustomerSearch(e.target.value)} placeholder="اكتب للبحث عن عميل..." autoComplete="off" required />
                  {filteredCustomers.length > 0 && ( <div className="absolute z-10 w-full bg-white border rounded-md mt-1 max-h-40 overflow-y-auto">{filteredCustomers.map(c => <div key={c.id} onClick={()=> handleSelectCustomer(c)} className="p-2 hover:bg-gray-100 cursor-pointer">{c.name}</div>)}</div> )}
                </div>
                {selectedCustomerContracts.length > 0 && (
                  <div>
                    <Label htmlFor="contractNumber">2. اختر العقد (اختياري)</Label>
                    <Select onValueChange={handleSelectContract} value={currentReceipt.contract_id || ''}><SelectTrigger><SelectValue placeholder="اختر عقد لتعبئة البيانات تلقائياً" /></SelectTrigger><SelectContent>{selectedCustomerContracts.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.contract_number} (المتبقي: {c.remaining_amount.toLocaleString()} {c.currency?.code})</SelectItem>)}</SelectContent></Select>
                  </div>
                )}
              </div>
              
              {/* قسم عرض تفاصيل العقد المختار */}
              {selectedContract && ( 
                <Card className="bg-gray-50 dark:bg-gray-800 border-gray-200">
                  <CardHeader className="p-3"><CardTitle className="text-md">تفاصيل العقد: {selectedContract.contract_number}</CardTitle></CardHeader>
                  <CardContent className="p-3 grid grid-cols-3 gap-3 text-sm">
                    <div><Label className="text-xs text-gray-500">الإجمالي</Label><p className="font-bold">{selectedContract.total_amount.toLocaleString()} {selectedContract.currency.code}</p></div>
                    <div><Label className="text-xs text-gray-500">المدفوع</Label><p className="font-bold text-green-600">{selectedContract.paid_amount.toLocaleString()} {selectedContract.currency.code}</p></div>
                    <div><Label className="text-xs text-gray-500">المتبقي</Label><p className="font-bold text-red-600">{selectedContract.remaining_amount.toLocaleString()} {selectedContract.currency.code}</p></div>
                  </CardContent>
                </Card> 
              )}

              {/* قسم تفاصيل الدفع والبيانات الأخرى */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 pt-2">
                <div>
                  <Label htmlFor="currency">عملة الدفع</Label>
                  <Select value={currentReceipt.currency_id} onValueChange={val => setCurrentReceipt({...currentReceipt, currency_id: val})} required><SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger><SelectContent>{currencies.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} ({c.code})</SelectItem>)}</SelectContent></Select>
                </div>
                <div>
                  <Label htmlFor="paidAmountInput">المبلغ المستلم</Label>
                  <Input id="paidAmountInput" type="number" step="any" value={paidAmountInput} onChange={e => setPaidAmountInput(e.target.value)} placeholder="أدخل المبلغ بعملة الدفع" required />
                </div>
                {isExchangeRateVisible && ( 
                  <div>
                    <Label htmlFor="exchangeRate">سعر الصرف</Label>
                    <Input id="exchangeRate" type="number" step="any" value={exchangeRate} onChange={e => setExchangeRate(e.target.value)} required />
                  </div> 
                )}
                {isExchangeRateVisible && ( 
                  <div>
                    <Label className="text-gray-500">المبلغ المعادل بعملة العقد</Label>
                    <div className="font-bold text-blue-600 p-2 bg-blue-50 dark:bg-blue-900/50 rounded-md h-10 flex items-center">{equivalentAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} {selectedContract?.currency.code}</div>
                  </div> 
                )}
                <div>
                  <Label htmlFor="paymentMethod">طريقة الدفع</Label>
                  <Select value={currentReceipt.payment_method} onValueChange={val => setCurrentReceipt({...currentReceipt, payment_method: val, bank_account_id: '', cash_box_id: ''})} required><SelectTrigger><SelectValue placeholder="اختر طريقة الدفع" /></SelectTrigger><SelectContent><SelectItem value="نقداً">نقداً</SelectItem><SelectItem value="تحويل بنكي">تحويل بنكي</SelectItem><SelectItem value="شيك">شيك</SelectItem><SelectItem value="بطاقة ائتمان">بطاقة ائتمان</SelectItem></SelectContent></Select>
                </div>
                <div>
                  {currentReceipt.payment_method === 'نقداً' && (
                    <><Label htmlFor="cash_box_id">الصندوق</Label><Select value={currentReceipt.cash_box_id || ''} onValueChange={val => setCurrentReceipt({...currentReceipt, cash_box_id: val})} required><SelectTrigger><SelectValue placeholder="اختر الصندوق" /></SelectTrigger><SelectContent>{cashBoxes.map(cb => <SelectItem key={cb.id} value={cb.id.toString()}>{cb.name}</SelectItem>)}</SelectContent></Select></>
                  )}
                  {['تحويل بنكي', 'شيك', 'بطاقة ائتمان'].includes(currentReceipt.payment_method) && (
                    <><Label htmlFor="bank_account_id">الحساب البنكي</Label><Select value={currentReceipt.bank_account_id || ''} onValueChange={val => setCurrentReceipt({...currentReceipt, bank_account_id: val})} required><SelectTrigger><SelectValue placeholder="اختر الحساب البنكي" /></SelectTrigger><SelectContent>{bankAccounts.map(ba => <SelectItem key={ba.id} value={ba.id.toString()}>{ba.name} - {ba.account_number}</SelectItem>)}</SelectContent></Select></>
                  )}
                </div>
                <div>
                  <Label htmlFor="date">تاريخ السند</Label>
                  <Input id="date" type="date" value={currentReceipt.date} onChange={e => setCurrentReceipt({...currentReceipt, date: e.target.value})} required/>
                </div>
                {/* تم حذف حقل ربط بمصروف من هنا */}
                <div className="md:col-span-2">
                  <Label htmlFor="description">البيان</Label>
                  <Textarea id="description" value={currentReceipt.description} onChange={e => setCurrentReceipt({...currentReceipt, description: e.target.value})} required/>
                </div>
              </div>
              <DialogFooter className="pt-4">
                <DialogClose asChild><Button type="button" variant="outline">إلغاء</Button></DialogClose>
                <Button type="submit">{isEditMode ? 'حفظ التعديلات' : 'إصدار السند'}</Button>
              </DialogFooter>
            </form>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* مكون الطباعة المخفي الذي يتم تمرير البيانات له */}
      <div style={{ display: 'none' }}>
        <PrintReceipt ref={printComponentRef} receipt={receiptToPrint} companyInfo={companyInfo} />
      </div>
    </div>
  );
};

export default ReceiptVouchers;