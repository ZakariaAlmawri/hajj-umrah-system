// src/components/Trips/TripManagement.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, PlusCircle, Eye, Users, MinusCircle } from 'lucide-react';
import { toast } from "sonner";

const TripManagement = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isTripDialogOpen, setIsTripDialogOpen] = useState(false);
  
  // --- State for the "Create Trip" form, now includes plan_id ---
  const [tripPlans, setTripPlans] = useState([]);
  const [newTrip, setNewTrip] = useState({
    name: '',
    start_date: '',
    end_date: '',
    plan_id: '' 
  });

  const navigate = useNavigate();

  // State for managing the Groups Dialog
  const [isGroupsDialogOpen, setIsGroupsDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [assignedGroups, setAssignedGroups] = useState([]);
  const [availableGroups, setAvailableGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(false);

  // --- Fetches both trips and the new trip plans ---
  const fetchTripsAndPlans = async () => {
    try {
      setLoading(true);
      const [tripsData, plansData] = await Promise.all([
        apiService.getTrips(),
        apiService.getTripPlans()
      ]);
      setTrips(tripsData);
      setTripPlans(plansData);
    } catch (err) {
      setError('فشل في تحميل البيانات.');
      toast.error('فشل في تحميل البيانات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTripsAndPlans();
  }, []);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setNewTrip(prev => ({ ...prev, [id]: value }));
  };

  // --- New handler for the Trip Plan select dropdown ---
  const handlePlanChange = (value) => {
    setNewTrip(prev => ({ ...prev, plan_id: value }));
  };

  const handleTripSubmit = async (e) => {
    e.preventDefault();
    if (!newTrip.name || !newTrip.start_date || !newTrip.end_date) {
      toast.error("يرجى ملء جميع الحقول المطلوبة.");
      return;
    }
    try {
      // The newTrip state now includes the optional plan_id
      await apiService.createTrip(newTrip);
      toast.success("تم إنشاء الرحلة بنجاح!");
      setIsTripDialogOpen(false);
      setNewTrip({ name: '', start_date: '', end_date: '', plan_id: '' }); // Reset form
      fetchTripsAndPlans(); // Refresh the list
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء الرحلة.");
      console.error(error);
    }
  };

  const handleViewStages = (tripId) => {
    navigate(`/trips/${tripId}/stages`);
  };

  // --- Functions for Managing Trip-Group Links ---
  const handleManageGroupsClick = async (trip) => {
    setSelectedTrip(trip);
    setIsGroupsDialogOpen(true);
    setGroupsLoading(true);
    try {
      const [assignedData, availableData] = await Promise.all([
        apiService.getTripGroups(trip.id),
        apiService.getAvailableGroups()
      ]);
      setAssignedGroups(assignedData);
      setAvailableGroups(availableData);
    } catch (err) {
      toast.error("فشل في تحميل بيانات المجموعات.");
    } finally {
      setGroupsLoading(false);
    }
  };

  const handleAddGroup = async (groupToAdd) => {
    try {
      await apiService.addGroupToTrip(selectedTrip.id, groupToAdd.id);
      setAvailableGroups(prev => prev.filter(g => g.id !== groupToAdd.id));
      setAssignedGroups(prev => [...prev, groupToAdd]);
      toast.success(`تمت إضافة "${groupToAdd.name}" إلى الرحلة.`);
    } catch (err) {
      toast.error("فشل في إضافة المجموعة.");
    }
  };

  const handleRemoveGroup = async (groupToRemove) => {
    try {
      await apiService.removeGroupFromTrip(selectedTrip.id, groupToRemove.id);
      setAssignedGroups(prev => prev.filter(g => g.id !== groupToRemove.id));
      setAvailableGroups(prev => [...prev, groupToRemove]);
      toast.success(`تمت إزالة "${groupToRemove.name}" من الرحلة.`);
    } catch (err) {
      toast.error("فشل في إزالة المجموعة.");
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (error) {
    return <div className="text-red-600 text-center">{error}</div>;
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>إدارة الرحلات</CardTitle>
            <CardDescription>عرض وإنشاء الرحلات الجديدة وربطها بالمجموعات.</CardDescription>
          </div>
          <Dialog open={isTripDialogOpen} onOpenChange={setIsTripDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="ml-2 h-4 w-4" />
                إنشاء رحلة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>رحلة جديدة</DialogTitle>
                <DialogDescription>أدخل تفاصيل الرحلة واختر خطة جاهزة لتعبئة المراحل تلقائياً.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleTripSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">اسم الرحلة</Label>
                    <Input id="name" value={newTrip.name} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="start_date" className="text-right">تاريخ البدء</Label>
                    <Input id="start_date" type="date" value={newTrip.start_date} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="end_date" className="text-right">تاريخ الانتهاء</Label>
                    <Input id="end_date" type="date" value={newTrip.end_date} onChange={handleInputChange} className="col-span-3" />
                  </div>
                  
                  {/* --- [NEW] Trip Plan Dropdown --- */}
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="plan_id" className="text-right">خطة الرحلة</Label>
                    <Select onValueChange={handlePlanChange}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="اختر خطة (اختياري)" />
                      </SelectTrigger>
                      <SelectContent>
                        {tripPlans.map(plan => (
                          <SelectItem key={plan.id} value={plan.id.toString()}>
                            {plan.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">إنشاء الرحلة</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم الرحلة</TableHead>
                <TableHead>تاريخ البدء</TableHead>
                <TableHead>تاريخ الانتهاء</TableHead>
                <TableHead>إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trips.length > 0 ? trips.map((trip) => (
                <TableRow key={trip.id}>
                  <TableCell className="font-medium">{trip.name}</TableCell>
                  <TableCell>{trip.start_date}</TableCell>
                  <TableCell>{trip.end_date}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleManageGroupsClick(trip)}>
                      <Users className="ml-2 h-4 w-4" />
                      إدارة المجموعات
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleViewStages(trip.id)}>
                      <Eye className="ml-2 h-4 w-4" />
                      عرض المراحل
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan="4" className="h-24 text-center">
                    لا توجد رحلات حتى الآن.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog for Managing Groups */}
      <Dialog open={isGroupsDialogOpen} onOpenChange={setIsGroupsDialogOpen}>
        <DialogContent className="max-w-4xl h-[70vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>إدارة المجموعات للرحلة: {selectedTrip?.name}</DialogTitle>
            <DialogDescription>
              أضف أو أزل المجموعات من هذه الرحلة. المجموعات المرتبطة ستتبع جدول ومراحل هذه الرحلة.
            </DialogDescription>
          </DialogHeader>
          {groupsLoading ? (
            <div className="flex-grow flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 flex-grow overflow-hidden">
              <div className="flex flex-col border rounded-lg p-4 overflow-hidden">
                <h3 className="font-semibold mb-2">المجموعات المرتبطة بالرحلة ({assignedGroups.length})</h3>
                <div className="flex-grow overflow-y-auto pr-2">
                  {assignedGroups.map(group => (
                    <div key={group.id} className="flex items-center justify-between p-2 mb-2 bg-gray-50 rounded">
                      <span>{group.name}</span>
                      <Button size="icon" variant="ghost" className="text-red-500" onClick={() => handleRemoveGroup(group)}>
                        <MinusCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {assignedGroups.length === 0 && <p className="text-sm text-gray-500 text-center mt-4">لا توجد مجموعات مرتبطة.</p>}
                </div>
              </div>
              <div className="flex flex-col border rounded-lg p-4 overflow-hidden">
                <h3 className="font-semibold mb-2">المجموعات المتاحة ({availableGroups.length})</h3>
                <div className="flex-grow overflow-y-auto pr-2">
                  {availableGroups.map(group => (
                    <div key={group.id} className="flex items-center justify-between p-2 mb-2 bg-gray-50 rounded">
                      <span>{group.name}</span>
                      <Button size="icon" variant="ghost" className="text-green-500" onClick={() => handleAddGroup(group)}>
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {availableGroups.length === 0 && <p className="text-sm text-gray-500 text-center mt-4">لا توجد مجموعات متاحة.</p>}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsGroupsDialogOpen(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TripManagement;