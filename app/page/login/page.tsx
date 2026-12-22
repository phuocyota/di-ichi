"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const CRM_API = "https://be.di-ichi.edu.vn";
const employee = "https://fe.employee.di-ichi.edu.vn/dashboard";
const hrm = "https://fe.hrm.di-ichi.edu.vn/";
const crm = "https://fe.crm.di-ichi.edu.vn/dashboard";
const destinations = new Map([
  ["TEACHER", "https://fe.teacher.di-ichi.edu.vn/dashboard"],
  ["STUDENT", "https://fe.student.di-ichi.edu.vn/"],
  ["SALE", employee],
  ["CSKH", employee],
  ["KINH_DOANH", employee],
  ["HRM", hrm],
  ["SUPER_HRM", hrm],
  ["ADMIN", crm],
  ["SUPER_ADMIN", crm],
]);

async function login(credentials: string) {
  const response = await fetch(`${CRM_API}/auth/portal/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: credentials,
  });
  const body = await response.json().catch(() => null);
  const message = body?.message || body?.error?.message;
  return {
    data: response.ok && body?.success ? body.data : null,
    error: (Array.isArray(message) ? message.join(" ") : typeof message === "string" && message)
      || "Đăng nhập không thành công. Vui lòng thử lại.",
  };
}

export default function LoginPage() {
  const [visible, setVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const credentials = JSON.stringify({ email, password: form.get("password") });
    setSending(true);
    setError("");
    try {
      const result = await login(credentials);
      if (!result.data) return setError(result.error);

      const { accessToken, userId, userType, deviceId, branchId, adminScope, fullName } = result.data;
      const destination = destinations.get(userType);
      if (!destination) return setError("Loại tài khoản chưa được hỗ trợ.");
      if (!accessToken) return setError("Không nhận được phiên đăng nhập.");
      if (userType === "HRM" && !branchId) return setError("Tài khoản chưa được gắn với chi nhánh.");

      const session = { accessToken, userId, userType, deviceId, branchId, adminScope, fullName, email };
      const cookie = "di_ichi_sso=" + encodeURIComponent(JSON.stringify(session));
      document.cookie = cookie + "; Domain=di-ichi.edu.vn; Path=/; Max-Age=60; Secure; SameSite=Strict";
      if (!document.cookie.split("; ").includes(cookie)) {
        return setError("Không thể chuyển phiên đăng nhập. Vui lòng kiểm tra cài đặt cookie.");
      }
      window.location.assign(destination);
    } catch {
      setError("Không thể đăng nhập. Vui lòng kiểm tra kết nối và thử lại.");
    } finally {
      setSending(false);
    }
  }

  const input = "mt-2 h-12 w-full rounded-2xl border border-slate-200 px-4 focus:outline-yellow-400";
  return (
    <section className="bg-slate-50 px-4 py-12 lg:py-20">
      <div className="mx-auto max-w-md overflow-hidden rounded-[36px] border border-slate-100 bg-white shadow-2xl">
        <div className="bg-[#07142B] px-6 py-9 text-center text-white">
          <p className="font-black uppercase tracking-[4px] text-yellow-400">DI-ICHI Education</p>
          <h1 className="mt-3 text-4xl font-black">Đăng nhập</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 p-6 text-slate-900 sm:p-9">
          <div>
            <label htmlFor="email" className="font-semibold">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required className={input} />
          </div>
          <div>
            <label htmlFor="password" className="font-semibold">Mật khẩu</label>
            <div className="relative">
              <input id="password" name="password" type={visible ? "text" : "password"}
                autoComplete="current-password" required className={input + " pr-12"} />
              <button type="button" aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setVisible(!visible)} className="absolute bottom-0 right-0 p-3 text-slate-500">
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={sending}
            className="h-14 w-full rounded-2xl bg-yellow-400 font-black transition hover:bg-yellow-300 disabled:opacity-60">
            {sending ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
      </div>
    </section>
  );
}
