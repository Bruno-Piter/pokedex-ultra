"use client";

import { Download, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addBackup, getBackupName, readBackup, writeBackup } from "@/features/backup/backup";
import { APK_URL, needsNewApk, pickFile, saveFile } from "@/features/backup/files";
import { createTeam, myTeams } from "@/features/champions/state/my-teams";
import { favorites } from "@/features/pokemon/state/favorites";
import { defineText } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/use-language";

const TEXT = defineText({
  en: {
    save: "Save backup",
    restore: "Restore backup",
    saved: (favorites: number, teams: number) =>
      `Backup saved with ${favorites} ${favorites === 1 ? "favorite" : "favorites"} and ${teams} ${teams === 1 ? "team" : "teams"}.`,
    failed: "The file couldn't be saved. Try another folder.",
    added: (favorites: number, teams: number) =>
      favorites + teams === 0
        ? "Nothing to add: this device already has everything in this backup."
        : `Added ${favorites} ${favorites === 1 ? "favorite" : "favorites"} and ${teams} ${teams === 1 ? "team" : "teams"}.`,
    invalid: "This file isn't a Pokédex Ultra backup. Nothing was changed.",
    newer: "This backup is from a newer version. Open the app with internet to update it. Nothing was changed.",
    oldApk: "This version of the app can't save or open files. Download the new one and install it over this one: your favorites and teams stay.",
    download: "Download the new version",
  },
  pt: {
    save: "Salvar backup",
    restore: "Restaurar backup",
    saved: (favorites, teams) =>
      `Backup salvo com ${favorites} ${favorites === 1 ? "favorito" : "favoritos"} e ${teams} ${teams === 1 ? "time" : "times"}.`,
    failed: "Não deu para salvar o arquivo. Tente em outra pasta.",
    added: (favorites, teams) =>
      favorites + teams === 0
        ? "Nada a adicionar: este aparelho já tem tudo o que está no backup."
        : `Adicionados: ${favorites} ${favorites === 1 ? "favorito" : "favoritos"} e ${teams} ${teams === 1 ? "time" : "times"}.`,
    invalid: "Este arquivo não é um backup do Pokédex Ultra. Nada foi alterado.",
    newer: "Este backup é de uma versão mais nova. Abra o app com internet para atualizar. Nada foi alterado.",
    oldApk: "Esta versão do app não salva nem abre arquivos. Baixe a nova e instale por cima: seus favoritos e times continuam aqui.",
    download: "Baixar a versão nova",
  },
  ja: {
    save: "バックアップ保存",
    restore: "バックアップ復元",
    saved: (favorites, teams) =>
      `お気に入り${favorites}件とチーム${teams}件のバックアップを保存しました。`,
    failed: "ファイルを保存できませんでした。別のフォルダーで試してください。",
    added: (favorites, teams) =>
      favorites + teams === 0
        ? "追加するものはありません。バックアップの内容はすべてこの端末にあります。"
        : `お気に入り${favorites}件とチーム${teams}件を追加しました。`,
    invalid: "Pokédex Ultraのバックアップではありません。何も変更していません。",
    newer: "新しいバージョンのバックアップです。インターネットにつないでアプリを開き、更新してください。何も変更していません。",
    oldApk: "このバージョンのアプリでは、ファイルの保存や読み込みができません。新しいバージョンをダウンロードして、上書きでインストールしてください。お気に入りとチームは残ります。",
    download: "新しいバージョンをダウンロード",
  },
});

/** Bigger than any backup: a video picked by mistake isn't even read. */
const MAX_BYTES = 5_000_000;

type Counts = { favorites: number; teams: number };
type Message =
  | { kind: "saved" | "added"; counts: Counts }
  | { kind: "failed" | "invalid" | "newer" | "oldApk" };

/** Saves favorites and teams to a file and adds the ones of a file to this device. */
export function BackupSettings() {
  const [language] = useLanguage();
  const t = TEXT[language];
  const [message, setMessage] = useState<Message>();

  const save = async () => {
    if (needsNewApk()) return setMessage({ kind: "oldApk" });
    const kept = { favorites: favorites.read(), teams: myTeams.read() };
    const now = new Date();
    const result = await saveFile(getBackupName(now), writeBackup(kept, now));
    if (result === "failed") setMessage({ kind: "failed" });
    else if (result === "saved") {
      setMessage({
        kind: "saved",
        counts: { favorites: kept.favorites.size, teams: kept.teams.length },
      });
    }
  };

  const restore = async () => {
    if (needsNewApk()) return setMessage({ kind: "oldApk" });
    const file = await pickFile();
    const text = file.size > MAX_BYTES ? "" : await file.text().catch(() => "");
    const backup = readBackup(text);
    if (backup.status !== "ok") return setMessage({ kind: backup.status });
    const current = { favorites: favorites.read(), teams: myTeams.read() };
    const next = addBackup(current, backup, language, () => createTeam().id);
    if (next.added.favorites) favorites.write(next.favorites);
    if (next.added.teams) myTeams.write([...next.teams]);
    setMessage({ kind: "added", counts: next.added });
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={save} className="h-10 rounded-xl px-2 text-xs font-semibold">
          <Download />
          {t.save}
        </Button>
        <Button variant="outline" onClick={restore} className="h-10 rounded-xl px-2 text-xs font-semibold">
          <Upload />
          {t.restore}
        </Button>
      </div>
      <div role="status" className="text-xs leading-relaxed text-muted-foreground">
        {message ? (
          <p className="pt-2.5">
            {"counts" in message
              ? t[message.kind](message.counts.favorites, message.counts.teams)
              : t[message.kind]}
          </p>
        ) : null}
        {message?.kind === "oldApk" ? (
          <a
            href={APK_URL}
            className="mt-2.5 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <Download className="size-4" />
            {t.download}
          </a>
        ) : null}
      </div>
    </>
  );
}
