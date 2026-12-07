# وثيقة الباك إند النهائية (v1 Final Schema) — Nile Trade CRM

> [!NOTE]
> النسخة النهائية المقفولة جاهزة للتنفيذ والمراجعة:
> - **`SERIAL PRIMARY KEY`** لكل الجداول (الأدوار، الصلاحيات، الاختيارات، الكتالوج، المؤسسات، والطلبات) — بدون أي `CREATE SEQUENCE` يدوي؛ الفرونت إند يركب البادئة عند العرض (`NT-0001`, `SAL-0001`, `MNT-0002`, `CMP-0003`).
> - **`profiles`:** `UUID` فقط لمطابقة `auth.users` في Supabase.
> - **`leads`:** `primary_phone` كـ PK (مع `ON UPDATE CASCADE` في `requests`).
> - **`daily_reports`:** Composite PK `(report_date, user_id)` بدون عمود `id` إضافي.
> - **التوقيت:** `TIMESTAMP(0)` بتوقيت القاهرة لحد الثواني بدون أي تحويل UTC، و`DATE` لتاريخ التقرير اليومي.
> - **بدون Triggers** و**بدون Indexes حالياً**.

---

## 1. الإضافة ودالة توحيد العربي (Normalization)

```sql
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- توحيد النصوص العربية (إزالة التشكيل، توحيد الألف والهاء والياء، وتقليص المسافات)
CREATE OR REPLACE FUNCTION public.normalize_arabic(input_text TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
STRICT
AS $$
  SELECT trim(
    regexp_replace(
      translate(
        regexp_replace(input_text, '[\u064B-\u065F\u0670]', '', 'g'),
        'أإآٱةى',
        'اااايه'
      ),
      '\s+', ' ', 'g'
    )
  );
$$;
```

---

## 2. جداول الأدوار والصلاحيات والموظفين (Read-Only عبر RLS)

```sql
CREATE TABLE public.roles (
  id   SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE, -- 'admin', 'director', 'sales_manager', 'sales', 'marketing'
  name TEXT NOT NULL
);

CREATE TABLE public.permissions (
  id   SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE, -- 'requests.view_all', 'requests.transfer', 'orgs.create'...
  name TEXT NOT NULL
);

CREATE TABLE public.role_permissions (
  role_id       INTEGER NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id INTEGER NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  TEXT NOT NULL,
  phone      TEXT,
  role_id    INTEGER NOT NULL REFERENCES public.roles(id),
  is_active  BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0),
  updated_at TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0)
);
```

---

## 3. جداول الاختيارات والكتالوج (`SERIAL PRIMARY KEY`)

```sql
CREATE TABLE public.product_sections (
  id      SERIAL PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL
);

CREATE TABLE public.product_categories (
  id         SERIAL PRIMARY KEY,
  section_id INTEGER NOT NULL REFERENCES public.product_sections(id),
  name_ar    TEXT NOT NULL,
  name_en    TEXT NOT NULL
);

CREATE TABLE public.products (
  id          SERIAL PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES public.product_categories(id),
  name_ar     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  pdf_url     TEXT,
  image_url   TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE public.request_types (
  id      SERIAL PRIMARY KEY,
  code    TEXT NOT NULL UNIQUE, -- 'sales', 'maintenance', 'complaint'
  name_ar TEXT NOT NULL,        -- 'طلب بيع', 'صيانة', 'شكوى'
  prefix  TEXT NOT NULL UNIQUE  -- 'SAL', 'MNT', 'CMP' (للعرض في الفرونت إند)
);

CREATE TABLE public.request_stages (
  id              SERIAL PRIMARY KEY,
  request_type_id INTEGER NOT NULL REFERENCES public.request_types(id) ON DELETE CASCADE,
  code            TEXT NOT NULL,
  name_ar         TEXT NOT NULL,
  sort_order      INTEGER NOT NULL,
  is_terminal     BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (request_type_id, code)
);

CREATE TABLE public.report_activity_types (
  id      SERIAL PRIMARY KEY,
  name_ar TEXT NOT NULL UNIQUE
);
```

---

## 4. جداول الشغل الأساسية (Core CRM Tables)

```sql
-- 1) المؤسسات والمصانع (PK = id SERIAL، والفرونت إند يعرض NT-0001)
CREATE TABLE public.organizations (
  id                  SERIAL PRIMARY KEY,
  name                TEXT NOT NULL,
  normalized_name     TEXT GENERATED ALWAYS AS (public.normalize_arabic(name)) STORED,
  governorate         TEXT,
  address             TEXT,
  email               TEXT,
  commercial_register TEXT UNIQUE,
  created_by          UUID REFERENCES public.profiles(id),
  created_at          TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0),
  updated_at          TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0)
);

-- 2) العملاء / أرقام التليفونات (PK = primary_phone)
CREATE TABLE public.leads (
  primary_phone   TEXT PRIMARY KEY,
  extra_phones    TEXT[] NOT NULL DEFAULT '{}',
  full_name       TEXT NOT NULL,
  previous_names  JSONB NOT NULL DEFAULT '[]'::jsonb,
  whatsapp_phone  TEXT,
  email           TEXT,
  governorate     TEXT,
  role_in_org     TEXT,
  organization_id INTEGER REFERENCES public.organizations(id) ON DELETE SET NULL,
  created_by      UUID REFERENCES public.profiles(id),
  created_at      TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0),
  updated_at      TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0)
);

-- 3) سجل الطلبات (PK = id SERIAL، والفرونت إند يعرض SAL-0001 / MNT-0002 / CMP-0003)
CREATE TABLE public.requests (
  id                   SERIAL PRIMARY KEY,
  request_type_id      INTEGER NOT NULL REFERENCES public.request_types(id),
  stage_id             INTEGER NOT NULL REFERENCES public.request_stages(id),
  lead_phone           TEXT NOT NULL REFERENCES public.leads(primary_phone) ON UPDATE CASCADE,
  organization_id      INTEGER REFERENCES public.organizations(id) ON DELETE SET NULL,
  assigned_to          UUID REFERENCES public.profiles(id),
  primary_product_id   INTEGER REFERENCES public.products(id),
  secondary_product_id INTEGER REFERENCES public.products(id),
  details              JSONB NOT NULL DEFAULT '{}'::jsonb,
  history_points       JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_activity_at     TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0),
  created_by           UUID REFERENCES public.profiles(id),
  created_at           TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0),
  updated_at           TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0)
);
```

---

## 5. جدول التقارير اليومية (`daily_reports`)

```sql
CREATE TABLE public.daily_reports (
  report_date DATE NOT NULL,
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  items       JSONB NOT NULL DEFAULT '[]'::jsonb,
  status      TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending_approval', 'rejected')),
  is_late     BOOLEAN NOT NULL DEFAULT false,
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMP(0),
  created_at  TIMESTAMP(0) NOT NULL DEFAULT (now() AT TIME ZONE 'Africa/Cairo')::timestamp(0),
  PRIMARY KEY (report_date, user_id)
);
```

---

## 6. سياسة الأمان والـ RLS

```sql
CREATE OR REPLACE FUNCTION public.is_active_employee()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;
```

- **`roles`, `permissions`, `role_permissions`, `profiles`:** قراءة فقط (`SELECT`) للموظف النشط؛ أي تعديل من الفرونت إند مرفوض 100% (يتم من Supabase Dashboard فقط).
- **باقي الجداول:** متاحة للموظف النشط عبر `(SELECT public.is_active_employee())`، وإدارة صلاحيات الأدوار في الفرونت إند حالياً.
