import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "غير مصرح: مفيش توكن دخول" }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user: caller },
      error: authErr,
    } = await userClient.auth.getUser();

    if (authErr || !caller) {
      return jsonResponse({ error: "جلسة الدخول غير صالحة" }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: callerProfile, error: callerErr } = await adminClient
      .from("profiles")
      .select("id, is_active, role:roles(code)")
      .eq("id", caller.id)
      .single();

    const callerRole = callerProfile?.role?.code;
    if (
      callerErr ||
      !callerProfile?.is_active ||
      !["admin", "director"].includes(callerRole)
    ) {
      return jsonResponse(
        { error: "غير مصرح لك بإدارة حسابات الموظفين" },
        403,
      );
    }

    const body = await req.json();
    const { action } = body;

    if (action === "list") {
      const [profilesRes, deptsRes, usersRes] = await Promise.all([
        adminClient
          .from("profiles")
          .select(
            "id, full_name, phone, is_active, created_at, department_id, role:roles(id, code, name)",
          )
          .order("created_at", { ascending: false }),
        adminClient.from("departments").select("id, name_ar"),
        adminClient.auth.admin.listUsers({ perPage: 1000 }),
      ]);

      if (profilesRes.error) throw profilesRes.error;
      if (deptsRes.error) throw deptsRes.error;
      if (usersRes.error) throw usersRes.error;

      const emailMap = new Map(
        (usersRes.data?.users ?? []).map((u) => [u.id, u.email ?? ""]),
      );
      const deptMap = new Map(
        (deptsRes.data ?? []).map((d) => [d.id, { id: d.id, name_ar: d.name_ar }]),
      );

      const items = (profilesRes.data ?? []).map((p) => ({
        ...p,
        email: emailMap.get(p.id) || "",
        department: p.department_id ? deptMap.get(p.department_id) ?? null : null,
      }));

      return jsonResponse({ items });
    }

    if (action === "create") {
      const {
        fullName,
        email,
        password,
        phone = null,
        roleId,
        departmentId = null,
      } = body;

      if (!fullName?.trim() || !email?.trim() || !password || !roleId) {
        return jsonResponse(
          { error: "الاسم والبريد الإلكتروني وكلمة المرور والدور مطلوبين" },
          400,
        );
      }

      const { data: created, error: createErr } =
        await adminClient.auth.admin.createUser({
          email: email.trim(),
          password,
          email_confirm: true,
        });

      if (createErr) throw createErr;

      const { error: profileErr } = await adminClient.from("profiles").insert({
        id: created.user.id,
        full_name: fullName.trim(),
        phone: phone?.trim() || null,
        role_id: Number(roleId),
        department_id: departmentId ? Number(departmentId) : null,
        is_active: true,
      });

      if (profileErr) {
        await adminClient.auth.admin.deleteUser(created.user.id);
        throw profileErr;
      }

      return jsonResponse({ id: created.user.id, ok: true });
    }

    if (action === "update") {
      const {
        userId,
        fullName,
        phone = null,
        roleId,
        departmentId = null,
        isActive = true,
      } = body;

      if (!userId || !fullName?.trim() || !roleId) {
        return jsonResponse({ error: "بيانات التعديل غير مكتملة" }, 400);
      }

      const updatePayload = {
        full_name: fullName.trim(),
        phone: phone?.trim() || null,
        role_id: Number(roleId),
        department_id: departmentId ? Number(departmentId) : null,
      };

      if (userId !== caller.id) {
        updatePayload.is_active = Boolean(isActive);
      }

      const { error: updateErr } = await adminClient
        .from("profiles")
        .update(updatePayload)
        .eq("id", userId);

      if (updateErr) throw updateErr;

      return jsonResponse({ ok: true });
    }

    if (action === "reset_password") {
      const { userId, newPassword } = body;
      if (!userId || !newPassword || newPassword.length < 6) {
        return jsonResponse(
          { error: "كلمة المرور يجب أن لا تقل عن 6 أحرف" },
          400,
        );
      }

      const { error: passErr } =
        await adminClient.auth.admin.updateUserById(userId, {
          password: newPassword,
        });

      if (passErr) throw passErr;

      return jsonResponse({ ok: true });
    }

    if (action === "delete") {
      const { userId, transferToUserId } = body;
      if (!userId || !transferToUserId) {
        return jsonResponse(
          { error: "يرجى تحديد الموظف البديل لنقل البيانات إليه" },
          400,
        );
      }
      if (userId === caller.id) {
        return jsonResponse({ error: "لا يمكنك حذف حسابك الشخصي" }, 400);
      }

      const { error: transferErr } = await adminClient.rpc(
        "admin_transfer_and_cleanup_employee",
        {
          p_target_user_id: userId,
          p_transfer_to_user_id: transferToUserId,
        },
      );
      if (transferErr) throw transferErr;

      const { error: delErr } =
        await adminClient.auth.admin.deleteUser(userId);
      if (delErr) throw delErr;

      return jsonResponse({ ok: true });
    }

    return jsonResponse({ error: "عملية غير معروفة" }, 400);
  } catch (err) {
    return jsonResponse(
      { error: err?.message || "حدث خطأ غير متوقع في الخادم" },
      400,
    );
  }
});
