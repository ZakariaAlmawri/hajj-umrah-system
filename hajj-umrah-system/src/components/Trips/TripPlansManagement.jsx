// src/components/Trips/TripPlansManagement.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, PlusCircle, Edit } from 'lucide-react';
import { toast } from 'sonner';

const TripPlansManagement = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPlan, setNewPlan] = useState({ name: '', type: 'Hajj' });
  const navigate = useNavigate();

  const fetchPlans = async () => {
    try {
      const data = await apiService.getTripPlans();
      setPlans(data);
    } catch (error) {
      toast.error('فشل في تحميل خطط الرحلات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // src/components/Trips/TripPlansManagement.jsx

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    console.log("Creating plan with this data:", newPlan);

    if (!newPlan.name.trim()) {
      toast.error('اسم الخطة مطلوب.');
      return;
    }
    try {
      const createdPlan = await apiService.createTripPlan(newPlan);
      toast.success('تم إنشاء الخطة بنجاح!');
      setIsDialogOpen(false);
      setNewPlan({ name: '', type: 'Hajj' });
      navigate(`/trips/plans/${createdPlan.id}`);
    } catch (error) {
      // --- THIS IS THE FIX ---
      // We now display the specific error.message from the backend,
      // with a fallback to the generic message if needed.
      toast.error(error.message || 'فشل في إنشاء الخطة.');
      console.error("Detailed error:", error); // Also log the full error for more details
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>إدارة خطط الرحلات (القوالب)</CardTitle>
          <CardDescription>إنشاء وتعديل قوالب الرحلات الجاهزة للاستخدام.</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><PlusCircle className="ml-2 h-4 w-4" /> إنشاء خطة جديدة</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>خطة رحلة جديدة</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreatePlan}>
              <div className="grid gap-4 py-4">
                <Label htmlFor="name">اسم الخطة</Label>
                <Input id="name" value={newPlan.name} onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })} placeholder="مثال: خطة الحج - 14 يوم" />
              </div>
              <DialogFooter>
                <Button type="submit">إنشاء وبدء التعديل</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>اسم الخطة (القالب)</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.length > 0 ? plans.map((plan) => (
              <TableRow key={plan.id}>
                <TableCell className="font-medium">{plan.name}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => navigate(`/trips/plans/${plan.id}`)}>
                    <Edit className="ml-2 h-4 w-4" /> تعديل المراحل
                  </Button>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan="2" className="h-24 text-center">لا توجد خطط معرفة بعد.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default TripPlansManagement;