import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Edit, Trash2, Star, Key } from 'lucide-react'
import { toast } from 'sonner'
import apiService from '../../utils/api'; // تأكد من أن هذا المسار صحيح لمشروعك

const FinancialAccounts = () => {
  // --- States ---
  const [banks, setBanks] = useState([])
  const [cashBoxes, setCashBoxes] = useState([])
  const [currencies, setCurrencies] = useState([])
  const [expenses, setExpenses] = useState([])
  const [expenseCategories, setExpenseCategories] = useState([])

  // Dialog and Form States
  const [newBank, setNewBank] = useState({ name: '', account_number: '', account_name: '', currency_code: '' })
  const [editingBank, setEditingBank] = useState(null)
  const [isBankDialogOpen, setIsBankDialogOpen] = useState(false)
  const [isEditBankDialogOpen, setIsEditBankDialogOpen] = useState(false)

  const [newCashBox, setNewCashBox] = useState({ name: '', currency_code: '', location: '' })
  const [editingCashBox, setEditingCashBox] = useState(null)
  const [isCashBoxDialogOpen, setIsCashBoxDialogOpen] = useState(false)
  const [isEditCashBoxDialogOpen, setIsEditCashBoxDialogOpen] = useState(false)

  const [newCurrency, setNewCurrency] = useState({ code: '', name: '', symbol: '', exchange_rate: '' })
  const [editingCurrency, setEditingCurrency] = useState(null)
  const [isCurrencyDialogOpen, setIsCurrencyDialogOpen] = useState(false)
  const [isEditCurrencyDialogOpen, setIsEditCurrencyDialogOpen] = useState(false)
  
  const [newExpense, setNewExpense] = useState({ name: '', description: '', category: '' })
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null);
  const [isEditExpenseDialogOpen, setIsEditExpenseDialogOpen] = useState(false);


  // New states for adding expense category
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  // --- Data Fetching ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const currenciesData = await apiService.getCurrencies();
        setCurrencies(currenciesData.currencies || []);

        const [banksData, cashBoxesData, expensesData, categoriesData] = await Promise.all([
          apiService.getBanks(),
          apiService.getCashBoxes(),
          apiService.getExpenses(),
          apiService.getExpenseCategories()
        ]);
        setBanks(banksData.banks || []);
        setCashBoxes(cashBoxesData.cash_boxes || []);
        setExpenses(expensesData.expenses || []);
        setExpenseCategories(categoriesData.categories || []);

      } catch (error) {
        toast.error(`فشل في تحميل البيانات الأساسية: ${error.message}`);
      }
    };
    fetchData();
  }, []);

  const formatCurrencyDisplay = (amount, currencyCode) => {
    const currencyInfo = currencies.find(c => c.code === currencyCode);
    return `${amount ? amount.toLocaleString() : '0'} ${currencyInfo?.symbol || currencyCode}`;
  };

  // --- Handlers for Bank Accounts ---
  const handleAddBank = async () => {
    if (!newBank.name || !newBank.account_number || !newBank.account_name || !newBank.currency_code) {
      return toast.error('يرجى ملء جميع حقول البنك المطلوبة.');
    }
    try {
      const data = await apiService.createBank(newBank);
      setBanks(prev => [...prev, data.bank]);
      setNewBank({ name: '', account_number: '', account_name: '', currency_code: '' });
      setIsBankDialogOpen(false);
      toast.success('تمت إضافة الحساب البنكي بنجاح!');
    } catch (error) {
      toast.error(`خطأ في إضافة البنك: ${error.message}`);
    }
  };

  const handleUpdateBank = async () => {
    if (!editingBank) return;
    try {
      const data = await apiService.updateBank(editingBank.id, editingBank);
      setBanks(prev => prev.map(b => (b.id === editingBank.id ? data.bank : b)));
      setIsEditBankDialogOpen(false);
      setEditingBank(null);
      toast.success('تم تحديث الحساب البنكي بنجاح!');
    } catch (error) {
      toast.error(`خطأ في تحديث البنك: ${error.message}`);
    }
  };
  
  const handleDeleteBank = (bankId) => {
    toast('هل أنت متأكد من حذف هذا الحساب البنكي؟', {
      action: { label: 'تأكيد الحذف', onClick: async () => {
        try {
          await apiService.deleteBank(bankId);
          setBanks(prev => prev.filter(b => b.id !== bankId));
          toast.success('تم حذف الحساب البنكي بنجاح!');
        } catch (error) {
          toast.error(`خطأ في حذف البنك: ${error.message}`);
        }
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  // --- Handlers for Cash Boxes ---
  const handleAddCashBox = async () => {
    if (!newCashBox.name || !newCashBox.currency_code) {
      return toast.error('يرجى ملء اسم الصندوق والعملة.');
    }
    try {
      const data = await apiService.createCashBox(newCashBox);
      setCashBoxes(prev => [...prev, data.cash_box]);
      setNewCashBox({ name: '', currency_code: '', location: '' });
      setIsCashBoxDialogOpen(false);
      toast.success('تمت إضافة الصندوق بنجاح!');
    } catch (error) {
      toast.error(`خطأ في إضافة الصندوق: ${error.message}`);
    }
  };

  const handleUpdateCashBox = async () => {
    if (!editingCashBox) return;
    try {
      const data = await apiService.updateCashBox(editingCashBox.id, editingCashBox);
      setCashBoxes(prev => prev.map(c => (c.id === editingCashBox.id ? data.cash_box : c)));
      setIsEditCashBoxDialogOpen(false);
      setEditingCashBox(null);
      toast.success('تم تحديث الصندوق بنجاح!');
    } catch (error) {
      toast.error(`خطأ في تحديث الصندوق: ${error.message}`);
    }
  };
  
  const handleDeleteCashBox = (cashBoxId) => {
    toast('هل أنت متأكد من حذف هذا الصندوق؟', {
      action: { label: 'تأكيد الحذف', onClick: async () => {
        try {
          await apiService.deleteCashBox(cashBoxId);
          setCashBoxes(prev => prev.filter(c => c.id !== cashBoxId));
          toast.success('تم حذف الصندوق بنجاح!');
        } catch (error) {
          toast.error(`خطأ في حذف الصندوق: ${error.message}`);
        }
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  // --- Handlers for Currencies ---
  const handleAddCurrency = async () => {
    if (!newCurrency.code || !newCurrency.name || !newCurrency.symbol || !newCurrency.exchange_rate) {
      return toast.error('يرجى ملء جميع حقول العملة المطلوبة.');
    }
    try {
      await apiService.createCurrency({ ...newCurrency, exchange_rate: parseFloat(newCurrency.exchange_rate) });
      const updatedCurrencies = await apiService.getCurrencies();
      setCurrencies(updatedCurrencies.currencies);
      setNewCurrency({ code: '', name: '', symbol: '', exchange_rate: '' });
      setIsCurrencyDialogOpen(false);
      toast.success('تمت إضافة العملة بنجاح!');
    } catch (error) {
      toast.error(`خطأ في إضافة العملة: ${error.message}`);
    }
  };
  
  const handleUpdateCurrency = async () => {
    if (!editingCurrency) return;
    try {
      await apiService.updateCurrency(editingCurrency.id, { ...editingCurrency, exchange_rate: parseFloat(editingCurrency.exchange_rate) });
      const updatedCurrencies = await apiService.getCurrencies();
      setCurrencies(updatedCurrencies.currencies);
      setIsEditCurrencyDialogOpen(false);
      setEditingCurrency(null);
      toast.success('تم تحديث العملة بنجاح!');
    } catch (error) {
      toast.error(`خطأ في تحديث العملة: ${error.message}`);
    }
  };

  const handleDeleteCurrency = (currencyId) => {
    toast('هل أنت متأكد من حذف هذه العملة؟', {
      action: { label: 'تأكيد الحذف', onClick: async () => {
        try {
          await apiService.deleteCurrency(currencyId);
          setCurrencies(prev => prev.filter(c => c.id !== currencyId));
          toast.success('تم حذف العملة بنجاح!');
        } catch (error) {
          toast.error(`خطأ في حذف العملة: ${error.message}`);
        }
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  const handleSetDefaultCurrency = (currencyId) => {
    toast('هل تريد تعيين هذه العملة كافتراضية؟ سيتم إعادة حساب جميع أسعار الصرف.', {
      action: { label: 'نعم, قم بالتعيين', onClick: async () => {
        try {
          const data = await apiService.setDefaultCurrency(currencyId);
          setCurrencies(data.currencies);
          toast.success('تم تعيين العملة الافتراضية بنجاح!');
        } catch (error) {
          toast.error(`خطأ في تعيين العملة الافتراضية: ${error.message}`);
        }
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  // --- Handlers for Expenses ---
  const handleAddExpense = async () => {
    if (!newExpense.name) {
        return toast.error('اسم المصروف مطلوب.');
    }
    try {
      const data = await apiService.createExpense(newExpense);
      setExpenses(prev => [data.expense, ...prev].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)));
      setNewExpense({ name: '', description: '', category: '' });
      setIsExpenseDialogOpen(false);
      toast.success('تم إضافة المصروف بنجاح!');
    } catch (error) {
      toast.error(`خطأ في إضافة المصروف: ${error.message}`);
    }
  };

  const handleUpdateExpense = async () => {
    if (!editingExpense) return;
    try {
      const data = await apiService.updateExpense(editingExpense.id, editingExpense);
      setExpenses(prev => prev.map(e => (e.id === editingExpense.id ? data.expense : e)));
      setIsEditExpenseDialogOpen(false);
      setEditingExpense(null);
      toast.success('تم تحديث المصروف بنجاح!');
    } catch (error) {
      toast.error(`خطأ في تحديث المصروف: ${error.message}`);
    }
  };

  const handleDeleteExpense = (expenseId) => {
     toast('هل أنت متأكد من حذف هذا المصروف؟', {
      action: { label: 'تأكيد الحذف', onClick: async () => {
        try {
          await apiService.deleteExpense(expenseId);
          setExpenses(prev => prev.filter(e => e.id !== expenseId));
          toast.success('تم حذف المصروف بنجاح!');
        } catch (error) {
          toast.error(`خطأ في حذف المصروف: ${error.message}`);
        }
      }},
      cancel: { label: 'إلغاء' },
    });
  };

  // --- Handler for adding an expense category ---
  const handleAddNewCategory = async () => {
    if (!newCategoryName.trim()) {
      return toast.error('اسم الفئة مطلوب.');
    }
    try {
      const data = await apiService.createExpenseCategory({ name: newCategoryName });
      const newCategory = data.category;
      
      setExpenseCategories(prev => [...prev, newCategory].sort((a, b) => a.name.localeCompare(b.name)));
      setNewExpense(prev => ({...prev, category: newCategory.name}));
      
      setNewCategoryName('');
      setIsCategoryDialogOpen(false);
      toast.success('تمت إضافة الفئة بنجاح!');
    } catch (error) {
      toast.error(`خطأ في إضافة الفئة: ${error.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">الحسابات المالية</h1>
        <p className="text-muted-foreground">إدارة البنوك والصناديق والعملات والمصاريف</p>
      </div>

      <Tabs defaultValue="banks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="banks">الحسابات البنكية</TabsTrigger>
          <TabsTrigger value="cashboxes">الصناديق</TabsTrigger>
          <TabsTrigger value="currencies">العملات</TabsTrigger>
          <TabsTrigger value="expenses">المصاريف</TabsTrigger>
        </TabsList>
        
        {/* ==================== BANKS TAB ==================== */}
        <TabsContent value="banks" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">الحسابات البنكية</h2>
            <Dialog open={isBankDialogOpen} onOpenChange={setIsBankDialogOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="ml-2 h-4 w-4" /> إضافة حساب بنكي</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة حساب بنكي جديد</DialogTitle>
                  <DialogDescription>أدخل بيانات الحساب البنكي ليتم إضافته إلى القائمة.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">اسم البنك</Label>
                    <Input id="bankName" value={newBank.name} onChange={(e) => setNewBank({...newBank, name: e.target.value})} placeholder="البنك الأهلي" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">رقم الحساب</Label>
                    <Input id="accountNumber" value={newBank.account_number} onChange={(e) => setNewBank({...newBank, account_number: e.target.value})} placeholder="123456789" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountName">اسم الحساب</Label>
                    <Input id="accountName" value={newBank.account_name} onChange={(e) => setNewBank({...newBank, account_name: e.target.value})} placeholder="اسم صاحب الحساب" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bankCurrency">العملة</Label>
                    <Select value={newBank.currency_code} onValueChange={(value) => setNewBank({...newBank, currency_code: value})}>
                      <SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger>
                      <SelectContent>
                        {currencies.map((c) => <SelectItem key={c.id} value={c.code}>{c.name} ({c.symbol})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                    <Button variant="outline" onClick={() => setIsBankDialogOpen(false)}>إلغاء</Button>
                    <Button onClick={handleAddBank}>إضافة الحساب</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم البنك</TableHead>
                    <TableHead>رقم الحساب</TableHead>
                    <TableHead>اسم الحساب</TableHead>
                    <TableHead>الرصيد</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {banks.map((bank) => (
                    <TableRow key={bank.id}>
                      <TableCell className="font-medium">{bank.name}</TableCell>
                      <TableCell>{bank.account_number}</TableCell>
                      <TableCell>{bank.account_name}</TableCell>
                      <TableCell>{formatCurrencyDisplay(bank.balance, bank.currency_code)}</TableCell>
                      <TableCell><Badge variant={bank.status === 'active' ? 'default' : 'secondary'}>{bank.status === 'active' ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <Button variant="outline" size="icon" onClick={() => { setEditingBank(bank); setIsEditBankDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="icon" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteBank(bank.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== CASH BOXES TAB ==================== */}
        <TabsContent value="cashboxes" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">الصناديق</h2>
            <Dialog open={isCashBoxDialogOpen} onOpenChange={setIsCashBoxDialogOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="ml-2 h-4 w-4" /> إضافة صندوق</Button>
              </DialogTrigger>
               <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة صندوق جديد</DialogTitle>
                  <DialogDescription>أدخل بيانات الصندوق الجديد ليتم إضافته إلى القائمة.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="cashBoxName">اسم الصندوق</Label>
                    <Input id="cashBoxName" value={newCashBox.name} onChange={(e) => setNewCashBox({...newCashBox, name: e.target.value})} placeholder="الصندوق الرئيسي" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cashBoxLocation">الموقع</Label>
                    <Input id="cashBoxLocation" value={newCashBox.location} onChange={(e) => setNewCashBox({...newCashBox, location: e.target.value})} placeholder="المكتب الرئيسي" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cashBoxCurrency">العملة</Label>
                    <Select value={newCashBox.currency_code} onValueChange={(value) => setNewCashBox({...newCashBox, currency_code: value})}>
                      <SelectTrigger><SelectValue placeholder="اختر العملة" /></SelectTrigger>
                      <SelectContent>
                         {currencies.map((c) => <SelectItem key={c.id} value={c.code}>{c.name} ({c.symbol})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                   <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                    <Button variant="outline" onClick={() => setIsCashBoxDialogOpen(false)}>إلغاء</Button>
                    <Button onClick={handleAddCashBox}>إضافة الصندوق</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
           <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم الصندوق</TableHead>
                    <TableHead>الرصيد</TableHead>
                    <TableHead>الموقع</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cashBoxes.map((box) => (
                    <TableRow key={box.id}>
                      <TableCell className="font-medium">{box.name}</TableCell>
                      <TableCell>{formatCurrencyDisplay(box.balance, box.currency_code)}</TableCell>
                      <TableCell>{box.location}</TableCell>
                      <TableCell><Badge variant={box.status === 'active' ? 'default' : 'secondary'}>{box.status === 'active' ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <Button variant="outline" size="icon" onClick={() => { setEditingCashBox(box); setIsEditCashBoxDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="icon" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteCashBox(box.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* ==================== CURRENCIES TAB ==================== */}
        <TabsContent value="currencies" className="space-y-4">
           <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">العملات</h2>
            <Dialog open={isCurrencyDialogOpen} onOpenChange={setIsCurrencyDialogOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="ml-2 h-4 w-4" /> إضافة عملة</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة عملة جديدة</DialogTitle>
                  <DialogDescription>أدخل تفاصيل العملة الجديدة وسعر صرفها مقابل العملة الأساسية.</DialogDescription>
                </DialogHeader>
                 <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="currencyName">اسم العملة</Label>
                    <Input id="currencyName" value={newCurrency.name} onChange={(e) => setNewCurrency({...newCurrency, name: e.target.value})} placeholder="دولار أمريكي" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="currencyCode">رمز العملة (3 أحرف)</Label>
                      <Input id="currencyCode" value={newCurrency.code} onChange={(e) => setNewCurrency({...newCurrency, code: e.target.value.toUpperCase()})} placeholder="USD" maxLength={3} />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="currencySymbol">الرمز</Label>
                      <Input id="currencySymbol" value={newCurrency.symbol} onChange={(e) => setNewCurrency({...newCurrency, symbol: e.target.value})} placeholder="$" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exchangeRate">سعر الصرف (مقابل العملة الأساسية)</Label>
                    <Input id="exchangeRate" type="number" value={newCurrency.exchange_rate} onChange={(e) => setNewCurrency({...newCurrency, exchange_rate: e.target.value})} placeholder="530" />
                  </div>
                  <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                    <Button variant="outline" onClick={() => setIsCurrencyDialogOpen(false)}>إلغاء</Button>
                    <Button onClick={handleAddCurrency}>إضافة العملة</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم العملة</TableHead>
                    <TableHead>سعر الصرف</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currencies.map((currency) => (
                    <TableRow key={currency.id} className={currency.is_default ? 'bg-blue-50 dark:bg-blue-900/20' : ''}>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          <span>{currency.name} ({currency.code})</span>
                          {currency.is_default && <Star className="h-4 w-4 mr-2 text-yellow-500 fill-current" />}
                        </div>
                        <div className="text-sm text-muted-foreground">{currency.symbol}</div>
                      </TableCell>
                      <TableCell>{currency.exchange_rate}</TableCell>
                      <TableCell><Badge variant={currency.is_default ? 'default' : 'secondary'}>{currency.is_default ? 'أساسية' : 'فرعية'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <Button variant="outline" size="icon" onClick={() => { setEditingCurrency(currency); setIsEditCurrencyDialogOpen(true); }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          {!currency.is_default && (
                            <>
                              <Button variant="outline" size="icon" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteCurrency(currency.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="icon" onClick={() => handleSetDefaultCurrency(currency.id)} title="تعيين كعملة أساسية">
                                <Key className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== EXPENSES TAB ==================== */}
        <TabsContent value="expenses" className="space-y-4">
           <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">المصاريف</h2>
            <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="ml-2 h-4 w-4" /> إضافة مصروف</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة مصروف جديد</DialogTitle>
                  <DialogDescription>أدخل تفاصيل المصروف الجديد ليتم تسجيله في النظام.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="expenseName">اسم المصروف</Label>
                    <Input id="expenseName" value={newExpense.name} onChange={(e) => setNewExpense({...newExpense, name: e.target.value})} placeholder="أدخل اسم المصروف" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expenseCategory">الفئة</Label>
                    <div className="flex items-center space-x-2 space-x-reverse">
                       <Select value={newExpense.category} onValueChange={(value) => setNewExpense({...newExpense, category: value})}>
                        <SelectTrigger className="flex-grow"><SelectValue placeholder="اختر الفئة" /></SelectTrigger>
                        <SelectContent>
                          {expenseCategories.map((category) => (
                            <SelectItem key={category.id} value={category.name}>{category.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                        <DialogTrigger asChild>
                           <Button variant="outline" size="icon" type="button" aria-label="إضافة فئة جديدة">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>إضافة فئة مصروف جديدة</DialogTitle>
                            <DialogDescription>سيتم حفظ هذه الفئة للاستخدام المستقبلي.</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                             <div className="space-y-2">
                              <Label htmlFor="newCategoryName">اسم الفئة</Label>
                              <Input id="newCategoryName" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="مثال: مصاريف حكومية" />
                            </div>
                            <div className="flex justify-end pt-4">
                              <Button onClick={handleAddNewCategory}>حفظ الفئة</Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expenseDescription">الوصف</Label>
                    <Textarea id="expenseDescription" value={newExpense.description} onChange={(e) => setNewExpense({...newExpense, description: e.target.value})} placeholder="أدخل وصف المصروف" />
                  </div>
                  <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                    <Button variant="outline" onClick={() => setIsExpenseDialogOpen(false)}>إلغاء</Button>
                    <Button onClick={handleAddExpense}>إضافة المصروف</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>اسم المصروف</TableHead>
                    <TableHead>الفئة</TableHead>
                    <TableHead>الوصف</TableHead>
                    <TableHead>تاريخ الإنشاء</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell className="font-medium">{expense.name}</TableCell>
                      <TableCell>{expense.category || '-'}</TableCell>
                      <TableCell className="max-w-xs truncate">{expense.description || '-'}</TableCell>
                      <TableCell>{expense.created_at ? new Date(expense.created_at).toLocaleDateString('ar-SA') : '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <Button variant="outline" size="icon" onClick={() => { setEditingExpense(expense); setIsEditExpenseDialogOpen(true); }}>
                             <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="icon" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteExpense(expense.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* ==================== DIALOGS FOR EDITING ==================== */}
      <Dialog open={isEditBankDialogOpen} onOpenChange={setIsEditBankDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل حساب بنكي</DialogTitle>
            <DialogDescription>قم بتحديث معلومات الحساب البنكي. انقر على "حفظ" عند الانتهاء.</DialogDescription>
          </DialogHeader>
          {editingBank && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>اسم البنك</Label>
                <Input value={editingBank.name} onChange={(e) => setEditingBank({...editingBank, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>رقم الحساب</Label>
                <Input value={editingBank.account_number} onChange={(e) => setEditingBank({...editingBank, account_number: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>اسم الحساب</Label>
                <Input value={editingBank.account_name} onChange={(e) => setEditingBank({...editingBank, account_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>العملة</Label>
                <Select value={editingBank.currency_code} onValueChange={(value) => setEditingBank({...editingBank, currency_code: value})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{currencies.map((c) => <SelectItem key={c.id} value={c.code}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                <Button variant="outline" onClick={() => setIsEditBankDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleUpdateBank}>حفظ التغييرات</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditCashBoxDialogOpen} onOpenChange={setIsEditCashBoxDialogOpen}>
        <DialogContent>
           <DialogHeader>
             <DialogTitle>تعديل صندوق</DialogTitle>
             <DialogDescription>قم بتحديث بيانات الصندوق. انقر على "حفظ" عند الانتهاء.</DialogDescription>
           </DialogHeader>
          {editingCashBox && (
             <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>اسم الصندوق</Label>
                  <Input value={editingCashBox.name} onChange={(e) => setEditingCashBox({...editingCashBox, name: e.target.value})} />
                </div>
                 <div className="space-y-2">
                  <Label>الموقع</Label>
                  <Input value={editingCashBox.location} onChange={(e) => setEditingCashBox({...editingCashBox, location: e.target.value})} />
                </div>
                 <div className="space-y-2">
                  <Label>العملة</Label>
                   <Select value={editingCashBox.currency_code} onValueChange={(value) => setEditingCashBox({...editingCashBox, currency_code: value})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{currencies.map((c) => <SelectItem key={c.id} value={c.code}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                 <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                  <Button variant="outline" onClick={() => setIsEditCashBoxDialogOpen(false)}>إلغاء</Button>
                  <Button onClick={handleUpdateCashBox}>حفظ التغييرات</Button>
                </div>
              </div>
          )}
        </DialogContent>
      </Dialog>
      
      <Dialog open={isEditCurrencyDialogOpen} onOpenChange={setIsEditCurrencyDialogOpen}>
        <DialogContent>
           <DialogHeader>
             <DialogTitle>تعديل عملة</DialogTitle>
             <DialogDescription>قم بتحديث تفاصيل العملة. انقر على "حفظ" عند الانتهاء.</DialogDescription>
           </DialogHeader>
            {editingCurrency && (
               <div className="space-y-4 py-4">
                 <div className="space-y-2">
                  <Label>اسم العملة</Label>
                  <Input value={editingCurrency.name} onChange={(e) => setEditingCurrency({...editingCurrency, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <Label>رمز العملة</Label>
                    <Input value={editingCurrency.code} onChange={(e) => setEditingCurrency({...editingCurrency, code: e.target.value.toUpperCase()})} maxLength={3} />
                  </div>
                   <div className="space-y-2">
                    <Label>الرمز</Label>
                    <Input value={editingCurrency.symbol} onChange={(e) => setEditingCurrency({...editingCurrency, symbol: e.target.value})} />
                  </div>
                </div>
                 <div className="space-y-2">
                  <Label>سعر الصرف</Label>
                  <Input type="number" value={editingCurrency.exchange_rate} onChange={(e) => setEditingCurrency({...editingCurrency, exchange_rate: e.target.value})} disabled={editingCurrency.is_default}/>
                  {editingCurrency.is_default && <p className="text-xs text-muted-foreground">لا يمكن تغيير سعر صرف العملة الأساسية.</p>}
                </div>
                <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                  <Button variant="outline" onClick={() => setIsEditCurrencyDialogOpen(false)}>إلغاء</Button>
                  <Button onClick={handleUpdateCurrency}>حفظ التغييرات</Button>
                </div>
              </div>
            )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditExpenseDialogOpen} onOpenChange={setIsEditExpenseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل مصروف</DialogTitle>
            <DialogDescription>قم بتحديث بيانات المصروف. انقر على "حفظ" عند الانتهاء.</DialogDescription>
          </DialogHeader>
          {editingExpense && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editExpenseName">اسم المصروف</Label>
                <Input id="editExpenseName" value={editingExpense.name} onChange={(e) => setEditingExpense({ ...editingExpense, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editExpenseCategory">الفئة</Label>
                <Select value={editingExpense.category} onValueChange={(value) => setEditingExpense({ ...editingExpense, category: value })}>
                  <SelectTrigger><SelectValue placeholder="اختر الفئة" /></SelectTrigger>
                  <SelectContent>
                    {expenseCategories.map((category) => (
                      <SelectItem key={category.id} value={category.name}>{category.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editExpenseDescription">الوصف</Label>
                <Textarea id="editExpenseDescription" value={editingExpense.description} onChange={(e) => setEditingExpense({ ...editingExpense, description: e.target.value })} />
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse pt-4">
                <Button variant="outline" onClick={() => setIsEditExpenseDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleUpdateExpense}>حفظ التغييرات</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  )
}

export default FinancialAccounts

