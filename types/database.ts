export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export type MemberRole = "owner" | "admin" | "manager" | "staff";
export type MemberStatus = "pending" | "active" | "rejected";
export type BusinessStatus = "onboarding" | "active" | "suspended";
export type SubscriptionStatus = "active" | "cancelled" | "past_due" | "trialing";

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  logo_url: string | null;
  cover_url: string | null;
  profile_image_url: string | null;
  brand_color: string | null;
  website: string | null;
  whatsapp_number: string | null;
  social_links: Json | null;
  working_hours: Json | null;
  is_published: boolean;
  show_prices_publicly: boolean;
  status: BusinessStatus;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessMember {
  id: string;
  business_id: string;
  user_id: string;
  role: MemberRole;
  status: MemberStatus;
  invited_by: string | null;
  invite_token: string | null;
  invite_email: string | null;
  invite_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  name: string;
  display_name: string;
  price_monthly: number;
  max_products: number;
  max_customers: number;
  max_enquiries: number;
  max_orders: number;
  max_team_members: number;
  max_businesses: number;
  features: string[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Subscription {
  id: string;
  business_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  trial_ends_at: string | null;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  assigned_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface UsageRecord {
  id: string;
  business_id: string;
  metric: string;
  value: number;
  recorded_at: string;
}

export interface PlatformAdmin {
  id: string;
  user_id: string;
  created_at: string;
}

export type ProductType = "product" | "service";
export type ProductStatus = "draft" | "published" | "archived";

export interface Product {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  category: string | null;
  sku: string | null;
  type: ProductType;
  price: number | null;
  images: string[] | null;
  status: ProductStatus;
  is_featured: boolean;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus = "new" | "contacted" | "follow_up" | "converted" | "closed";

export interface Enquiry {
  id: string;
  business_id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  product_id: string | null;
  product_name: string | null;
  message: string | null;
  status: EnquiryStatus;
  source: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnquiryNote {
  id: string;
  enquiry_id: string;
  business_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

export type OrderStatus =
  | "pending" | "confirmed" | "processing"
  | "ready" | "dispatched" | "delivered" | "cancelled";

export interface Order {
  id: string;
  business_id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  status: OrderStatus;
  total_amount: number;
  notes: string | null;
  order_date: string;
  expected_delivery_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
  created_at: string;
}

export interface BusinessSettings {
  id: string;
  business_id: string;
  notifications: Json | null;
  public_profile_settings: Json | null;
  created_at: string;
  updated_at: string;
}

// Composite types used in UI
export interface BusinessWithRole extends Business {
  role: MemberRole;
}

export interface MemberWithProfile extends BusinessMember {
  profiles: Pick<Profile, "full_name" | "email" | "avatar_url"> | null;
}

export interface SubscriptionWithPlan extends Subscription {
  plans: Plan;
}

export interface Database {
  public: {
    Tables: {
      profiles:          { Row: Profile;          Insert: Partial<Profile>;          Update: Partial<Profile> };
      businesses:        { Row: Business;          Insert: Partial<Business>;         Update: Partial<Business> };
      business_members:  { Row: BusinessMember;    Insert: Partial<BusinessMember>;   Update: Partial<BusinessMember> };
      plans:             { Row: Plan;              Insert: Partial<Plan>;             Update: Partial<Plan> };
      subscriptions:     { Row: Subscription;      Insert: Partial<Subscription>;     Update: Partial<Subscription> };
      usage_records:     { Row: UsageRecord;       Insert: Partial<UsageRecord>;      Update: Partial<UsageRecord> };
      platform_admins:   { Row: PlatformAdmin;     Insert: Partial<PlatformAdmin>;    Update: Partial<PlatformAdmin> };
      products:          { Row: Product;           Insert: Partial<Product>;          Update: Partial<Product> };
      customers:         { Row: Customer;          Insert: Partial<Customer>;         Update: Partial<Customer> };
      enquiries:         { Row: Enquiry;           Insert: Partial<Enquiry>;          Update: Partial<Enquiry> };
      enquiry_notes:     { Row: EnquiryNote;       Insert: Partial<EnquiryNote>;      Update: Partial<EnquiryNote> };
      orders:            { Row: Order;             Insert: Partial<Order>;            Update: Partial<Order> };
      order_items:       { Row: OrderItem;         Insert: Partial<OrderItem>;        Update: Partial<OrderItem> };
      business_settings: { Row: BusinessSettings;  Insert: Partial<BusinessSettings>; Update: Partial<BusinessSettings> };
    };
    Views: Record<string, never>;
    Functions: {
      get_my_business_ids:   { Args: Record<string, never>; Returns: string[] };
      my_role_in_business:   { Args: { p_business_id: string }; Returns: string };
      is_platform_admin:     { Args: Record<string, never>; Returns: boolean };
    };
    Enums: {
      member_role: MemberRole;
      member_status: MemberStatus;
      business_status: BusinessStatus;
      subscription_status: SubscriptionStatus;
      product_type: ProductType;
      product_status: ProductStatus;
      enquiry_status: EnquiryStatus;
      order_status: OrderStatus;
    };
  };
}
