import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import apiService from '../../utils/api';
import { toast } from 'sonner';

const VisaFormDialog = ({ isOpen, onClose, visa, onSave }) => {
  const [formData, setFormData] = useState({});
  const [customers, setCustomers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const customersResponse = await apiService.getCustomers();
        const groupsResponse = await apiService.getGroups();
        setCustomers(customersResponse.customers || []);
        setGroups(groupsResponse.groups || []);
      } catch (error) {
        toast.error('فشل في جلب بيانات العملاء والمجموعات');
      }
    };
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (visa) {
      setFormData({
        customer_id: visa.customer_id || '',
        group_id: visa.group_id || '',
        visa_type: visa.visa_type || 'umrah',
        passport_number: visa.passport_number || '',
        submission_date: visa.submission_date ? visa.submission_date.split('T')[0] : '',
        notes: visa.notes || '',
      });
    } else {
      setFormData({
        customer_id: '',
        group_id: '',
        visa_type: 'umrah',
        passport_number: '',
        submission_date: new Date().toISOString().split('T')[0],
        notes: '',
      });
    }
  }, [visa, isOpen]);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customer_id || !formData.passport_number || !formData.submission_date) {
      toast.error('يرجى ملء جميع الحقول المطلوبة: العميل، رقم الجواز، وتاريخ التقديم.');
      return;
    }
    setIsSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      toast.error('حدث خطأ أثناء حفظ التأشيرة: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{visa ? 'تعديل بيانات التأشيرة' : 'إضافة تأشيرة جديدة'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customer_id">العميل</Label>
              <Select
                value={formData.customer_id?.toString() || ''}
                onValueChange={(value) => handleChange('customer_id', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر العميل" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="passport_number">رقم الجواز</Label>
              <Input
                id="passport_number"
                value={formData.passport_number || ''}
                onChange={(e) => handleChange('passport_number', e.target.value)}
              />
            </div>
            {/* --- هنا تم التعديل --- */}
            <div className="space-y-2">
              <Label htmlFor="group_id">المجموعة (اختياري)</Label>
              <Select
                value={formData.group_id?.toString() || ''}
                onValueChange={(value) => {
                  const finalValue = value === 'none' ? '' : value;
                  handleChange('group_id', finalValue);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر المجموعة" />
                </SelectTrigger>
                <SelectContent>
                   <SelectItem value="none">بدون مجموعة</SelectItem>
                  {groups.map(g => <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {/* --- انتهى التعديل --- */}
            <div className="space-y-2">
              <Label htmlFor="visa_type">نوع التأشيرة</Label>
              <Select
                value={formData.visa_type || 'umrah'}
                onValueChange={(value) => handleChange('visa_type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر النوع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="umrah">عمرة</SelectItem>
                  <SelectItem value="hajj">حج</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="submission_date">تاريخ التقديم</Label>
              <Input
                id="submission_date"
                type="date"
                value={formData.submission_date || ''}
                onChange={(e) => handleChange('submission_date', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">ملاحظات</Label>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="أي ملاحظات إضافية"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VisaFormDialog;