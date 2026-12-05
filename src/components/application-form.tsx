"use client";

import { useState, useTransition } from "react";
import { importJob, saveApplication } from "@/app/actions/applications";
import { STATUSES, STATUS_LABEL, type ActionState, type Application } from "@/lib/types";
import { Input, Select, Textarea } from "./fields";
import { ActionForm, Notice } from "./form";

export function ApplicationForm({ application }: { application?: Application }) {
  const [url, setUrl] = useState(application?.job_url ?? "");
  const [description, setDescription] = useState(application?.job_description ?? "");
  const [imported, setImported] = useState<ActionState>({});
  const [importing, startImport] = useTransition();

  return (
    <ActionForm action={saveApplication} submit={application ? "Simpan perubahan" : "Simpan lamaran"}>
      {application && <input type="hidden" name="id" value={application.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Posisi yang dilamar" name="posisi" required maxLength={150} defaultValue={application?.posisi} />
        <Input label="Nama perusahaan" name="perusahaan" required maxLength={150} defaultValue={application?.perusahaan} />
        <Input label="Sumber lowongan" name="sumber" maxLength={150} placeholder="LinkedIn, situs perusahaan, …" defaultValue={application?.sumber} />
        <Select label="Status" name="status" defaultValue={application?.status ?? "draf"} options={STATUSES.map((s) => [s, STATUS_LABEL[s]] as const)} />
        <Input label="Tanggal melamar" name="tanggal_lamar" type="date" defaultValue={application?.tanggal_lamar ?? ""} />
        <Input label="Tanggal wawancara" name="tanggal_wawancara" type="date" defaultValue={application?.tanggal_wawancara ?? ""} />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-60 flex-1">
          <Input label="URL lowongan (opsional)" name="job_url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
        </div>
        <button
          type="button"
          className="btn"
          disabled={importing || !url}
          onClick={() =>
            startImport(async () => {
              const result = await importJob(url);
              if (result.text) setDescription(result.text);
              setImported(result);
            })
          }
        >
          {importing ? "Mengambil…" : "Ambil deskripsi"}
        </button>
      </div>
      <Notice state={imported} />
      <Textarea label="Deskripsi pekerjaan" name="job_description" rows={10} maxLength={20000} value={description} onChange={(e) => setDescription(e.target.value)} hint="Diperlukan untuk skor kecocokan dan saran CV." />
      <Textarea label="Catatan pribadi" name="catatan" rows={3} maxLength={5000} defaultValue={application?.catatan} />
    </ActionForm>
  );
}
