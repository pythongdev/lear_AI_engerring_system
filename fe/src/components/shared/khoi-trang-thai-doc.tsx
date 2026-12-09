import type { ReactNode } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

type Props = {
  dangTaiLanDau?: boolean;
  chuTai?: ReactNode;
  khungXuong?: ReactNode;
  dangCapNhat?: boolean;
  chuCapNhat?: ReactNode;
  loi?: ReactNode;
  docLai?: () => void;
  chuDocLai?: string;
  dangDocLai?: boolean;
  className?: string;
  classNameTai?: string;
  classNameCapNhat?: string;
};

// Chỉ bày trạng thái; lời tải, lỗi, bản cũ và nút đều do màn quyết.
export function KhoiTrangThaiDoc({ dangTaiLanDau, chuTai, khungXuong, dangCapNhat, chuCapNhat,
  loi, docLai, chuDocLai, dangDocLai, className, classNameTai, classNameCapNhat }: Props) {
  return <>
    {dangTaiLanDau && (khungXuong ? <div role="status" className={cn(className, classNameTai)}>
      <p>{chuTai}</p>{khungXuong}
    </div> : <p role="status" className={cn(className, classNameTai)}>{chuTai}</p>)}
    {dangCapNhat && <p role="status" className={cn(className, classNameCapNhat)}>{chuCapNhat}</p>}
    {loi != null && <Alert><AlertDescription>
      {loi}
      {docLai && chuDocLai && <Button type="button" variant="outline" className="min-h-11"
        disabled={dangDocLai} onClick={docLai}>{chuDocLai}</Button>}
    </AlertDescription></Alert>}
  </>;
}
