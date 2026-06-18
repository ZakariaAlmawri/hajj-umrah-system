// API base URL
const API_BASE_URL = '/api';// API utility functions
class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies for session management
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // GET request
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // POST request
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Authentication methods
  async login(credentials) {
    return this.post('/auth/login', credentials);
  }

  async logout() {
    return this.post('/auth/logout');
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  async checkSession() {
    return this.get('/auth/check-session');
  }

  // --- [جديد] Groups methods ---
  async getGroups() {
    return this.get('/groups');
  }

  async getGroup(id) {
    return this.get(`/groups/${id}`);
  }

  async createGroup(groupData) {
    return this.post('/groups', groupData);
  }

  async updateGroup(id, groupData) {
    return this.put(`/groups/${id}`, groupData);
  }

  async deleteGroup(id) {
    return this.delete(`/groups/${id}`);
  }

  async getGroupMembers(groupId) {
    return this.get(`/groups/${groupId}/members`);
  }

  async addMemberToGroup(groupId, customerData) {
    return this.post(`/groups/${groupId}/members`, customerData);
  }

  async removeMemberFromGroup(groupId, customerId) {
    return this.delete(`/groups/${groupId}/members/${customerId}`);
  }

  async getGroupsStats() {
    return this.get('/groups/stats');
  }

  async getGroupsByCampaign(campaignId) {
    return this.get(`/campaigns/${campaignId}/groups`);
  }

  // User management methods
  async getUsers() {
    return this.get('/users');
  }

  async getUser(id) {
    return this.get(`/users/${id}`);
  }

  async createUser(userData) {
    return this.post('/users', userData);
  }

  async updateUser(id, userData) {
    return this.put(`/users/${id}`, userData);
  }

  async deleteUser(id) {
    return this.delete(`/users/${id}`);
  }

  // Agents methods
  async getAgents() {
    return this.get('/agents');
  }

  async getAgent(id) {
    return this.get(`/agents/${id}`);
  }

  async createAgent(agentData) {
    return this.post('/agents', agentData);
  }

  async updateAgent(id, agentData) {
    return this.put(`/agents/${id}`, agentData);
  }

  async deleteAgent(id) {
    return this.delete(`/agents/${id}`);
  }

  async getAgentsByType(type) {
    return this.get(`/agents/by-type/${type}`);
  }

  async getActiveAgents() {
    return this.get('/agents/active');
  }

  // Suppliers methods
  async getSuppliers() {
    return this.get('/suppliers');
  }

  async getSupplier(id) {
    return this.get(`/suppliers/${id}`);
  }

  async createSupplier(supplierData) {
    return this.post('/suppliers', supplierData);
  }

  async updateSupplier(id, supplierData) {
    return this.put(`/suppliers/${id}`, supplierData);
  }

  async deleteSupplier(id) {
    return this.delete(`/suppliers/${id}`);
  }

  async searchSuppliers(query) {
    return this.get(`/suppliers/search?q=${encodeURIComponent(query)}`);
  }

  async getSuppliersByCategory(category) {
    return this.get(`/suppliers/by-category/${category}`);
  }

  // Agent Invoices methods
  async getAgentInvoices() {
    return this.get('/agent-invoices');
  }

  async getAgentInvoice(id) {
    return this.get(`/agent-invoices/${id}`);
  }

  async createAgentInvoice(invoiceData) {
    return this.post('/agent-invoices', invoiceData);
  }

  async updateAgentInvoice(id, invoiceData) {
    return this.put(`/agent-invoices/${id}`, invoiceData);
  }

  async deleteAgentInvoice(id) {
    return this.delete(`/agent-invoices/${id}`);
  }

  async getAgentInvoicesByAgent(agentId) {
    return this.get(`/agent-invoices/by-agent/${agentId}`);
  }

  async getAgentInvoicesByStatus(status) {
    return this.get(`/agent-invoices/by-status/${status}`);
  }

  // Purchase Invoices methods
  async getPurchaseInvoices() {
    return this.get('/purchase-invoices');
  }

  async getPurchaseInvoice(id) {
    return this.get(`/purchase-invoices/${id}`);
  }

  async createPurchaseInvoice(invoiceData) {
    return this.post('/purchase-invoices', invoiceData);
  }

  async updatePurchaseInvoice(id, invoiceData) {
    return this.put(`/purchase-invoices/${id}`, invoiceData);
  }

  async deletePurchaseInvoice(id) {
    return this.delete(`/purchase-invoices/${id}`);
  }

  async getPurchaseInvoicesBySupplier(supplierId) {
    return this.get(`/purchase-invoices/by-supplier/${supplierId}`);
  }

  async getPurchaseInvoicesByStatus(status) {
    return this.get(`/purchase-invoices/by-status/${status}`);
  }

  // Company Info methods
  async getCompanyInfo() {
    return this.get('/company-info');
  }

  async updateCompanyInfo(data) {
    return this.post('/company-info', data);
  }

  async uploadCompanyLogo(formData) {
    // Note: This needs a special request method for multipart/form-data
    const url = `${this.baseURL}/company-info/upload-logo`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        credentials: 'include', // Important for session cookies
        // Don't set Content-Type header, the browser does it automatically for FormData
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Roles and Permissions methods
  async getRoles() {
    return this.get('/roles');
  }

  async createRole(roleData) {
    return this.post('/roles', roleData);
  }

  async getPermissions() {
    return this.get('/permissions');
  }

  async getRolePermissions(roleId) {
    return this.get(`/roles/${roleId}/permissions`);
  }

  async updateRolePermissions(roleId, data) {
    return this.put(`/roles/${roleId}/permissions`, data);
  }

  async getCurrencies() {
    return this.get('/currencies');
  }

  async createCurrency(currencyData) {
    return this.post('/currencies', currencyData);
  }

  async updateCurrency(id, currencyData) {
    return this.put(`/currencies/${id}`, currencyData);
  }

  async deleteCurrency(id) {
    return this.delete(`/currencies/${id}`);
  }

  async setDefaultCurrency(id) {
    return this.post(`/currencies/${id}/set-default`, {});
  }

  async getBanks() {
    return this.get('/banks');
  }

  async createBank(bankData) {
    return this.post('/banks', bankData);
  }

  async updateBank(id, bankData) {
    return this.put(`/banks/${id}`, bankData);
  }

  async deleteBank(id) {
    return this.delete(`/banks/${id}`);
  }

  // Cash Boxes methods
  async getCashBoxes() {
    return this.get('/cash-boxes');
  }

  async getBankAccounts() {
    return this.get('/bank-accounts');
  }

  async createCashBox(cashBoxData) {
    return this.post('/cash-boxes', cashBoxData);
  }

  async updateCashBox(id, cashBoxData) {
    return this.put(`/cash-boxes/${id}`, cashBoxData);
  }

  async deleteCashBox(id) {
    return this.delete(`/cash-boxes/${id}`);
  }

  // Expenses methods
  async getExpenses() {
    return this.get('/expenses');
  }

  async createExpense(expenseData) {
    return this.post('/expenses', expenseData);
  }

  async updateExpense(id, expenseData) {
    return this.put(`/expenses/${id}`, expenseData);
  }

  async deleteExpense(id) {
    return this.delete(`/expenses/${id}`);
  }

  async getExpenseCategories() {
    return this.get('/expense-categories');
  }
  
  async createExpenseCategory(categoryData) {
    return this.post('/expense-categories', categoryData);
  }

  // Hotel methods
  async getHotels() {
    return this.get('/hotels');
  }

  async createHotel(hotelData) {
    return this.post('/hotels', hotelData);
  }

  async updateHotel(id, hotelData) {
    return this.put(`/hotels/${id}`, hotelData);
  }

  async deleteHotel(id) {
    return this.delete(`/hotels/${id}`);
  }

  // City methods
  async getCities() {
    return this.get('/cities');
  }

  async createCity(cityData) {
    return this.post('/cities', cityData);
  }

  // Hotel Rating methods
  async getRatings() {
    return this.get('/ratings');
  }

  async createRating(ratingData) {
    return this.post('/ratings', ratingData);
  }

  // Bus Types methods
  async getBusTypes() {
    return this.get('/bus-types');
  }

  async createBusType(busTypeData) {
    return this.post('/bus-types', busTypeData);
  }

  // Transportation methods
  async getTransportations() {
    return this.get('/transportations');
  }

  async createTransportation(transportationData) {
    return this.post('/transportations', transportationData);
  }

  async updateTransportation(id, transportationData) {
    return this.put(`/transportations/${id}`, transportationData);
  }

  async deleteTransportation(id) {
    return this.delete(`/transportations/${id}`);
  }

  // Catering Types methods
  async getCateringTypes() {
    return this.get('/catering-types');
  }

  async createCateringType(cateringTypeData) {
    return this.post('/catering-types', cateringTypeData);
  }

  // Catering methods
  async getCateringServices() {
    return this.get('/catering');
  }

  async createCateringService(cateringData) {
    return this.post('/catering', cateringData);
  }

  async updateCateringService(id, cateringData) {
    return this.put(`/catering/${id}`, cateringData);
  }

  async deleteCateringService(id) {
    return this.delete(`/catering/${id}`);
  }

  // Service Categories methods
  async getServiceCategories() {
    return this.get('/service-categories');
  }

  async createServiceCategory(categoryData) {
    return this.post('/service-categories', categoryData);
  }

  // Other Services methods
  async getOtherServices() {
    return this.get('/other-services');
  }

  async createOtherService(serviceData) {
    return this.post('/other-services', serviceData);
  }

  async updateOtherService(id, serviceData) {
    return this.put(`/other-services/${id}`, serviceData);
  }

  async deleteOtherService(id) {
    return this.delete(`/other-services/${id}`);
  }

  // Packages methods
  async getPackages() {
    return this.get('/packages');
  }

  async getPackage(id) {
    return this.get(`/packages/${id}`);
  }

  async createPackage(packageData) {
    return this.post('/packages', packageData);
  }

  async updatePackage(id, packageData) {
    return this.put(`/packages/${id}`, packageData);
  }

  async deletePackage(id) {
    return this.delete(`/packages/${id}`);
  }

  // Campaigns methods
  async getCampaigns() {
    return this.get('/campaigns');
  }

  async createCampaign(campaignData) {
    return this.post('/campaigns', campaignData);
  }

  async updateCampaign(id, campaignData) {
    return this.put(`/campaigns/${id}`, campaignData);
  }

  async deleteCampaign(id) {
    return this.delete(`/campaigns/${id}`);
  }

  // Customers methods
  async getCustomers() {
    return this.get('/customers');
  }

  async createCustomer(customerData) {
    return this.post('/customers', customerData);
  }

  async updateCustomer(id, customerData) {
    return this.put(`/customers/${id}`, customerData);
  }

  async deleteCustomer(id) {
    return this.delete(`/customers/${id}`);
  }

  async searchCustomers(query) {
    return this.get(`/customers/search?q=${encodeURIComponent(query)}`);
  }

  async getContracts() {
    return this.get('/contracts');
  }

  async createContract(contractData) {
    return this.post('/contracts', contractData);
  }

  async updateContract(id, contractData) {
    return this.put(`/contracts/${id}`, contractData);
  }

  async deleteContract(id) {
    return this.delete(`/contracts/${id}`);
  }

  // Receipt Vouchers methods
  async getReceiptVouchers() {
    return this.get('/receipt-vouchers');
  }

  async getReceiptVoucher(id) {
    return this.get(`/receipt-vouchers/${id}`);
  }

  async createReceiptVoucher(voucherData) {
    return this.post('/receipt-vouchers', voucherData);
  }

  async updateReceiptVoucher(id, voucherData) {
    return this.put(`/receipt-vouchers/${id}`, voucherData);
  }

  async deleteReceiptVoucher(id) {
    return this.delete(`/receipt-vouchers/${id}`);
  }

  // Payment Vouchers methods
  async getPaymentVouchers() {
    return this.get('/payment-vouchers');
  }

  async getPaymentVoucher(id) {
    return this.get(`/payment-vouchers/${id}`);
  }

  async createPaymentVoucher(voucherData) {
    return this.post('/payment-vouchers', voucherData);
  }

  async updatePaymentVoucher(id, voucherData) {
    return this.put(`/payment-vouchers/${id}`, voucherData);
  }

  async deletePaymentVoucher(id) {
    return this.delete(`/payment-vouchers/${id}`);
  }
  async getTrips() {
    return this.get('/trips');
  }

  /**
   * إنشاء رحلة جديدة.
   * @param {object} tripData - بيانات الرحلة مثل { name, start_date, end_date }.
   */
  async createTrip(tripData) {
    return this.post('/trips', tripData);
  }

  /**
   * جلب جميع مراحل رحلة معينة بناءً على الـ ID الخاص بها.
   * @param {number} tripId - الـ ID الخاص بالرحلة.
   */
  async getTripStages(tripId) {
    return this.get(`/trips/${tripId}/stages`);
  }

  /**
   * إنشاء مرحلة جديدة لرحلة معينة.
   * @param {number} tripId - الـ ID الخاص بالرحلة.
   * @param {object} stageData - بيانات المرحلة الجديدة.
   */
  async createTripStage(tripId, stageData) {
    return this.post(`/trips/${tripId}/stages`, stageData);
  }

  /**
   * تحديث بيانات مرحلة موجودة.
   * @param {number} stageId - الـ ID الخاص بالمرحلة.
   * @param {object} stageData - البيانات المحدثة للمرحلة.
   */
  async updateTripStage(stageId, stageData) {
    return this.put(`/stages/${stageId}`, stageData);
  }

  /**
   * حذف مرحلة معينة.
   * @param {number} stageId - الـ ID الخاص بالمرحلة المراد حذفها.
   */
  async deleteTripStage(stageId) {
    return this.delete(`/stages/${stageId}`);
  }
  async getTripGroups(tripId) {
    return this.get(`/trips/${tripId}/groups`);
  }

  async getAvailableGroups() {
    return this.get('/groups/available');
  }

  async addGroupToTrip(tripId, groupId) {
    return this.post(`/trips/${tripId}/groups`, { group_id: groupId });
  }

  async removeGroupFromTrip(tripId, groupId) {
    return this.delete(`/trips/${tripId}/groups/${groupId}`);
  }
  async getTripPlans() {
    return this.get('/trip-plans');
  }
   /**
   * Get the details of a single trip plan, including its stages.
   * @param {number} planId - The ID of the plan.
   */
  async getTripPlanDetails(planId) {
    return this.get(`/trip-plans/${planId}`);
  }
   // --- [ADD THIS MISSING FUNCTION] ---
  /**
   * Create a new trip plan template.
   * @param {object} planData - Data for the new plan, e.g., { name, type }.
   */
  async createTripPlan(planData) {
    return this.post('/trip-plans', planData);
  }

  /**
   * Update the details of a trip plan template.
   * @param {number} planId - The ID of the plan to update.
   * @param {object} planData - The updated data for the plan.
   */
  async updateTripPlan(planId, planData) {
    return this.put(`/trip-plans/${planId}`, planData);
  }

  /**
   * Delete a trip plan template.
   * @param {number} planId - The ID of the plan to delete.
   */
  async deleteTripPlan(planId) {
    return this.delete(`/trip-plans/${planId}`);
  }

  /**
   * Add a new template stage to a trip plan.
   * @param {number} planId - The ID of the plan to add the stage to.
   * @param {object} stageData - Data for the new stage, e.g., { name, day_offset, default_time }.
   */
  async addStageToPlan(planId, stageData) {
    return this.post(`/trip-plans/${planId}/stages`, stageData);
  }

  /**
   * Update a template stage.
   * @param {number} stageId - The ID of the template stage to update.
   * @param {object} stageData - The updated data for the stage.
   */
  async updatePlanStage(stageId, stageData) {
    return this.put(`/plan-stages/${stageId}`, stageData);
  }

  /**
   * Delete a template stage.
   * @param {number} stageId - The ID of the template stage to delete.
   */
  async deletePlanStage(stageId) {
    return this.delete(`/plan-stages/${stageId}`);
  }
  // Visa methods
async getVisas(filters = {}) {
  const params = new URLSearchParams(filters);
  return this.get(`/visas?${params}`);
}

async getVisa(id) {
  return this.get(`/visas/${id}`);
}

async createVisa(visaData) {
  return this.post('/visas', visaData);
}
async updateVisa(id, visaData) {
    return this.put(`/visas/${id}`, visaData);
  }
async updateVisaStatus(id, statusData) {
  return this.put(`/visas/${id}/status`, statusData);
}

async uploadVisaDocument(visaId, formData) {
  const url = `${this.baseURL}/visas/${visaId}/documents`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

async getVisaStats() {
  return this.get('/visas/stats');
}
 async approveVisa(id, formData) {
    // هذه الدالة ترسل بيانات FormData، لذلك لا نستخدم JSON
    return this.request(`/visas/${id}/approve`, {
      method: 'POST',
      body: formData,
      headers: {
        // لا تقم بتعيين 'Content-Type'، المتصفح سيفعل ذلك تلقائيًا لـ FormData
      },
    });
  }
  async getMonthlyRevenue() {
    return this.get('/stats/monthly-revenue');
  }

  async getCampaignStats() {
    return this.get('/stats/campaigns');
  }

  async getContractStats() {
    return this.get('/stats/contracts');
  }
  async upload(endpoint, method, formData) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      method: method, // 'POST' or 'PUT'
      body: formData,
      credentials: 'include',
      // لا تقم بتعيين 'Content-Type'، المتصفح سيقوم بذلك تلقائياً
    };

    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API upload failed:', error);
      throw error;
    }
  }


}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;

