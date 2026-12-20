import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { bool, ConfirmDelete, FormDialog, PageTitle, RequireRole, str, type DialogField, type Values } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Banner, InstagramPost, Notice } from "@/lib/site-data";

export const Route = createFileRoute("/admin/conteudo")({
  component: () => (
    <RequireRole roles={["admin"]}>
      <Page />
    </RequireRole>
  ),
});

const BANNER_FIELDS: DialogField[] = [
  { name: "title", label: "Título" },
  { name: "subtitle", label: "Texto de apoio" },
  { name: "image_url", label: "Imagem", type: "image" },
  { name: "cta_label", label: "Texto do botão", placeholder: "Ex.: Saiba mais" },
  { name: "link_url", label: "Link", placeholder: "Ex.: /planos" },
  { name: "sort_order", label: "Ordem de exibição" },
  { name: "active", label: "Exibir no site", type: "switch" },
];
const POST_FIELDS: DialogField[] = [
  { name: "post_url", label: "Link da publicação", placeholder: "https://www.instagram.com/p/..." },
  { name: "caption", label: "Legenda curta" },
  { name: "image_url", label: "Imagem da publicação", type: "image" },
  { name: "sort_order", label: "Ordem de exibição" },
  { name: "active", label: "Exibir no site", type: "switch" },
];
const NOTICE_FIELDS: DialogField[] = [
  { name: "title", label: "Título" },
  { name: "body", label: "Texto", type: "textarea" },
  { name: "active", label: "Exibir no site", type: "switch" },
];
const validLink = (s: string) => s === "" || s.startsWith("/") || s.startsWith("https://");

function Page() {
  const qc = useQueryClient();
  const router = useRouter();
  const [banner, setBanner] = useState<Banner | "new" | null>(null);
  const [post, setPost] = useState<InstagramPost | "new" | null>(null);
  const [notice, setNotice] = useState<Notice | "new" | null>(null);
  const data = useQuery({
    queryKey: ["admin", "content"],
    queryFn: async () => {
      const [b, p, n] = await Promise.all([
        supabase.from("banners").select("*").order("sort_order"),
        supabase.from("instagram_posts").select("*").order("sort_order"),
        supabase.from("notices").select("*").order("created_at", { ascending: false }).limit(50),
      ]);
      if (b.error) throw b.error;
      if (p.error) throw p.error;
      if (n.error) throw n.error;
      return { banners: b.data, posts: p.data, notices: n.data };
    },
  });
  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["admin"] });
    await router.invalidate();
  };
  const remove = async (table: "banners" | "instagram_posts" | "notices", id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return void toast.error("Não foi possível excluir.");
    toast.success("Excluído.");
    await refresh();
  };
  const saveBanner = async (v: Values) => {
    if (!str(v, "title")) throw new Error("Informe o título.");
    if (!validLink(str(v, "link_url"))) throw new Error("O link deve começar com / ou https://");
    const row = { title: str(v, "title"), subtitle: str(v, "subtitle"), image_url: str(v, "image_url"), cta_label: str(v, "cta_label"), link_url: str(v, "link_url"), sort_order: Number(str(v, "sort_order")) || 0, active: bool(v, "active") };
    const { error } = banner && banner !== "new" ? await supabase.from("banners").update(row).eq("id", banner.id) : await supabase.from("banners").insert(row);
    if (error) throw new Error("Não foi possível salvar o banner.");
    await refresh();
  };
  const savePost = async (v: Values) => {
    if (!str(v, "post_url").startsWith("https://www.instagram.com/")) throw new Error("Informe o link da publicação no Instagram.");
    const row = { post_url: str(v, "post_url"), caption: str(v, "caption"), image_url: str(v, "image_url"), sort_order: Number(str(v, "sort_order")) || 0, active: bool(v, "active") };
    const { error } = post && post !== "new" ? await supabase.from("instagram_posts").update(row).eq("id", post.id) : await supabase.from("instagram_posts").insert(row);
    if (error) throw new Error("Não foi possível salvar a publicação.");
    await refresh();
  };
  const saveNotice = async (v: Values) => {
    if (!str(v, "title")) throw new Error("Informe o título.");
    const data = { title: str(v, "title"), body: str(v, "body"), active: bool(v, "active") };
    const { error } = notice && notice !== "new" ? await supabase.from("notices").update(data).eq("id", notice.id) : await supabase.from("notices").insert(data);
    if (error) throw new Error("Não foi possível salvar o comunicado.");
    await refresh();
  };
  const row = (key: string, img: string, title: string, sub: string, active: boolean, onEdit: () => void, onDelete: () => void) => (
    <li key={key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
      {img ? <img src={img} alt="" className="size-14 rounded-lg object-cover" /> : <span className="size-14 rounded-lg bg-muted" />}
      <div className="min-w-0">
        <p className="truncate font-semibold">{title} {!active && <Badge variant="secondary">Oculto</Badge>}</p>
        <p className="truncate text-sm text-muted-foreground">{sub}</p>
      </div>
      <div className="flex items-center">
        <Button variant="ghost" size="icon" aria-label={`Editar ${title}`} onClick={onEdit}><Pencil /></Button>
        <ConfirmDelete label="este item" onConfirm={onDelete} />
      </div>
    </li>
  );

  return (
    <>
      <PageTitle title="Banners e conteúdo" text="Destaques da página inicial e publicações do Instagram exibidas no site." />
      <section className="rounded-2xl bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Banners</h2>
          <Button size="sm" onClick={() => setBanner("new")}><Plus /> Novo banner</Button>
        </div>
        {data.data?.banners.length === 0 && <p className="mt-4 text-sm text-muted-foreground">Nenhum banner cadastrado.</p>}
        <ul className="mt-2 divide-y">
          {(data.data?.banners ?? []).map((b) => row(b.id, b.image_url, b.title, b.subtitle || b.link_url, b.active, () => setBanner(b), () => void remove("banners", b.id)))}
        </ul>
      </section>
      <section className="mt-6 rounded-2xl bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Publicações do Instagram</h2>
          <Button size="sm" onClick={() => setPost("new")}><Plus /> Nova publicação</Button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Cole o link de cada publicação que deve aparecer no site (as seis primeiras são exibidas). Sem publicações cadastradas, o site mostra apenas o link para o perfil.
        </p>
        <ul className="mt-2 divide-y">
          {(data.data?.posts ?? []).map((p) => row(p.id, p.image_url, p.caption || "Publicação", p.post_url, p.active, () => setPost(p), () => void remove("instagram_posts", p.id)))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Comunicados</h2>
          <Button size="sm" onClick={() => setNotice("new")}><Plus /> Novo comunicado</Button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Avisos exibidos na Área do Cliente (os cinco mais recentes).</p>
        <ul className="mt-2 divide-y">
          {(data.data?.notices ?? []).map((n) => row(n.id, "", n.title, n.body, n.active, () => setNotice(n), () => void remove("notices", n.id)))}
        </ul>
      </section>

      <FormDialog
        open={notice !== null}
        onOpenChange={(o) => !o && setNotice(null)}
        title={notice === "new" ? "Novo comunicado" : "Editar comunicado"}
        fields={NOTICE_FIELDS}
        initial={notice && notice !== "new" ? { title: notice.title, body: notice.body, active: notice.active } : { title: "", body: "", active: true }}
        onSave={saveNotice}
      />
      <FormDialog
        open={banner !== null}
        onOpenChange={(o) => !o && setBanner(null)}
        title={banner === "new" ? "Novo banner" : "Editar banner"}
        fields={BANNER_FIELDS}
        initial={banner && banner !== "new" ? { title: banner.title, subtitle: banner.subtitle, image_url: banner.image_url, cta_label: banner.cta_label, link_url: banner.link_url, sort_order: String(banner.sort_order), active: banner.active } : { title: "", subtitle: "", image_url: "", cta_label: "", link_url: "", sort_order: "0", active: true }}
        onSave={saveBanner}
      />
      <FormDialog
        open={post !== null}
        onOpenChange={(o) => !o && setPost(null)}
        title={post === "new" ? "Nova publicação" : "Editar publicação"}
        fields={POST_FIELDS}
        initial={post && post !== "new" ? { post_url: post.post_url, caption: post.caption, image_url: post.image_url, sort_order: String(post.sort_order), active: post.active } : { post_url: "", caption: "", image_url: "", sort_order: "0", active: true }}
        onSave={savePost}
      />
    </>
  );
}
