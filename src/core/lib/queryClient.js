import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity, // الداتا تفضل صالحة في الكاش ومش بتتطلب تاني تلقائياً
      gcTime: 1000 * 60 * 30, // تفضل محفوظة في الذاكرة 30 دقيقة لو سبت الصفحة
      refetchOnWindowFocus: false, // ممنوع يجيب داتا لو خرجت من التاب ورجعت
      refetchOnReconnect: false, // ممنوع يعيد الجلب لو النت فصل ورجع
      retry: 1, // لو فشل يحاول مرة واحدة بس زيادة
    },
  },
});
