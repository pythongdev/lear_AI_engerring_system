"use client";

import { useId } from "react";
import { useGhiNhan, type K } from "./du-lieu-dao-tao";
import { canDaoTao, ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";
import { TrangThaiDocNhanVien } from "./nhan-vien-tien-cong-trang-thai";

function NoiDungGhiNhan({ record }: { record: K["TrainingRecord"] }) {
  return <>
    <p className="whitespace-pre-wrap break-words">{record.remark ?? "Chưa có nhận xét."}</p>
    <p className="text-sm text-muted-foreground">Người ghi: {record.person_name} · Ngày: {ngayHien(ngayVietNam(new Date(record.created_at)))}</p>
  </>;
}

export function DaoTaoNguoi({ nguoi }: { nguoi: number }) {
  const id = useId();
  const query = useGhiNhan(nguoi, false);
  const records = query.data?.training_records.filter((r) => r.trainee_person_id === nguoi && r.hidden_at === null);
  const cuoi = records?.at(-1);
  return <section aria-labelledby={id} className="space-y-3 border-t pt-6">
    <h3 id={id} className="text-base font-semibold">Đào tạo</h3>
    <TrangThaiDocNhanVien query={query} />
    {records && (records.length === 0 ? <p>Chưa có ghi nhận nào.</p> : <>
      <p>Trạng thái chung: {canDaoTao(records).has(nguoi) ? "Cần đào tạo" : "—"}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {([ ["pass", "Đã làm được"], ["not_yet", "Cần đào tạo"] ] as const).map(([rating, ten]) => {
          const nhom = records.filter((r) => r.rating === rating);
          return <section key={rating} aria-label={ten} className="space-y-2">
            <h4 className="font-medium">{ten}</h4>
            {nhom.length === 0 ? <p>Chưa có ghi nhận trong nhóm này.</p> : <ul className="space-y-3">
              {nhom.map((r) => <li key={r.training_record_id}><section aria-label={`Ghi nhận ${r.training_record_id}`} className="space-y-1 border-b pb-3">
                <NoiDungGhiNhan record={r} />
              </section></li>)}
            </ul>}
          </section>;
        })}
      </div>
      {cuoi && <section aria-label="Nhận xét gần nhất" className="space-y-2">
        <h4 className="font-medium">Nhận xét gần nhất</h4>
        <NoiDungGhiNhan record={cuoi} />
      </section>}
    </>)}
    <a className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href={`/chu-quan/dao-tao?nguoi=${nguoi}`}>Mở trang Đào tạo</a>
  </section>;
}
