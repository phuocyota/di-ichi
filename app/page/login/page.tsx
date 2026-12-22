"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, Eye, EyeOff, GraduationCap, LoaderCircle, Lock, Mail } from "lucide-react";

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

  const input = "h-[50px] w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 text-base placeholder:text-slate-500 hover:border-orange-500 focus:border-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-100 aria-invalid:border-red-600 motion-safe:transition-colors";
  const icon = "pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-700";
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700";

  return (
    <section className="bg-[radial-gradient(ellipse_at_top_left,#ffedd5,transparent_55%),linear-gradient(120deg,#fffbf6,#f8fafc)] px-4 py-6 sm:py-12 lg:px-8 lg:py-14 xl:py-20">
      <div className="mx-auto grid max-w-md overflow-hidden rounded-3xl bg-white text-slate-900 shadow-[0_16px_56px_-20px_rgba(67,37,14,0.22)] ring-1 ring-orange-950/5 lg:max-w-5xl lg:grid-cols-2 lg:rounded-[32px]">
        <div className="hidden bg-[#a63807] text-white lg:block">
          <div
            aria-hidden="true"
            className="h-[340px] bg-[linear-gradient(transparent_74%,#a63807),url('/image-courses/cong-dan-so.jpg')] bg-size-[100%_100%,100%_auto] bg-center bg-no-repeat"
          />
          <div className="px-10 pt-2 pb-10 xl:px-12">
            <h2 className="text-[32px] leading-tight font-extrabold xl:text-4xl">Chào mừng bạn trở lại!</h2>
            <p className="mt-3 max-w-sm text-lg leading-snug">
              Học sinh, giáo viên và nhân viên chỉ cần một tài khoản DI-ICHI để đăng nhập.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="min-w-0 px-6 py-7 sm:p-10 lg:px-12 lg:py-14 xl:px-14">
          <div className="mb-4 flex items-center gap-2 font-bold text-orange-800 lg:hidden">
            <GraduationCap aria-hidden="true" className="size-8 rounded-lg bg-orange-100 p-1" />
            DI-ICHI Education
          </div>
          <h1 className="text-3xl font-extrabold lg:text-4xl">Đăng nhập</h1>
          <p className="mt-1.5 text-slate-600">Nhập email và mật khẩu để tiếp tục.</p>

          <div className="mt-6 lg:mt-8">
            <label htmlFor="email" className="font-semibold">Email</label>
            <div className="group relative mt-1.5">
              <Mail aria-hidden="true" className={icon} />
              <input
                id="email" name="email" type="email" autoComplete="username" required
                placeholder="Nhập địa chỉ email" className={input}
                aria-invalid={!!error} aria-describedby={error ? "login-error" : undefined}
              />
            </div>
          </div>
          <div className="mt-4 lg:mt-5">
            <label htmlFor="password" className="font-semibold">Mật khẩu</label>
            <div className="group relative mt-1.5">
              <Lock aria-hidden="true" className={icon} />
              <input
                id="password" name="password" type={visible ? "text" : "password"}
                autoComplete="current-password" required placeholder="Nhập mật khẩu"
                className={input + " pr-14"}
                aria-invalid={!!error} aria-describedby={error ? "login-error" : undefined}
              />
              <button
                type="button" aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setVisible(!visible)}
                className="absolute inset-y-1 right-1 grid w-11 cursor-pointer place-items-center rounded-lg text-slate-600 hover:bg-orange-50 hover:text-orange-800 focus-visible:outline-2 focus-visible:outline-orange-700"
              >
                {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>
          {error && (
            <p id="login-error" role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm font-medium wrap-anywhere text-red-800">
              <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
              {error}
            </p>
          )}
          <button
            type="submit" disabled={sending} aria-busy={sending}
            className={`mt-6 flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#c44804] to-orange-700 text-lg font-bold text-white shadow-md shadow-orange-700/15 enabled:hover:brightness-90 enabled:active:brightness-80 disabled:cursor-wait disabled:from-slate-600 disabled:to-slate-600 motion-safe:transition ${focus}`}
          >
            {sending ? (
              <><LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" /> Đang đăng nhập…</>
            ) : (
              <>Đăng nhập <ArrowRight aria-hidden="true" size={20} /></>
            )}
          </button>
          <p className="mt-5 text-center text-slate-600 lg:mt-6">
            Chưa có tài khoản?{" "}
            <Link href="/page/registration" className={`rounded font-bold text-orange-700 underline-offset-4 hover:underline ${focus}`}>
              Đăng ký học
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
