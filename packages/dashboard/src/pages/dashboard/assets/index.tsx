import type { Asset } from "@service-unit-469/sendra-shared";
import dayjs from "dayjs";
import { FileImage, FileText, Plus, Trash2, Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import Badge from "../../../components/Badge/Badge";
import { BlackButton } from "../../../components/Buttons/BlackButton";
import Card from "../../../components/Card/Card";
import Modal from "../../../components/Overlay/Modal/Modal";
import Skeleton from "../../../components/Skeleton/Skeleton";
import Empty from "../../../components/Utility/Empty/Empty";
import { deleteModalCopy } from "../../../lib/actionCopy";
import { deleteAsset, uploadAsset, useAssets } from "../../../lib/hooks/assets";
import { useCurrentProject } from "../../../lib/hooks/projects";
import { useModalState } from "../../../lib/hooks/useModalState";

/**
 * Assets management page
 */
export default function Index() {
  const { data: assets, mutate } = useAssets();
  const [uploading, setUploading] = useState(false);
  const deleteModalOpen = useModalState();
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentProject = useCurrentProject();

  const openUploadDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) {
        toast.error("No files selected");
        return;
      }

      setUploading(true);
      try {
        for (const file of Array.from(files)) {
          await uploadAsset(currentProject.id, file);
          toast.success(`Uploaded ${file.name}`);
        }
        await mutate();
      } catch (error) {
        toast.error(`Failed to upload file: ${error instanceof Error ? error.message : "Unknown error"}`);
      } finally {
        setUploading(false);
        event.target.value = "";
      }
    },
    [mutate, currentProject.id],
  );

  const handleDelete = useCallback(async () => {
    if (!assetToDelete) return;

    try {
      await deleteAsset(currentProject.id, assetToDelete.id);
      toast.success("Asset deleted successfully");
      await mutate();
      deleteModalOpen.close();
      setAssetToDelete(null);
    } catch (error) {
      toast.error(`Failed to delete asset: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }, [assetToDelete, mutate, currentProject.id, deleteModalOpen.close]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const assetDeleteCopy = deleteModalCopy("asset", assetToDelete?.name ?? "this asset");

  return (
    <>
      <Card
        title={"Assets"}
        description={"Images and attachments for your emails"}
        actions={
          <>
            <BlackButton disabled={uploading} onClick={openUploadDialog}>
              {uploading ? <Upload strokeWidth={1.5} size={18} className="animate-pulse" /> : <Plus strokeWidth={1.5} size={18} />}
              {uploading ? "Uploading..." : "Upload"}
            </BlackButton>
            <input ref={fileInputRef} id="file-upload" type="file" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv" className="hidden" onChange={handleFileUpload} disabled={uploading} />
          </>
        }
      >
        {assets ? (
          assets.length > 0 ? (
            <div className={"grid grid-cols-1 gap-6 lg:grid-cols-3"}>
              {assets.map((asset) => {
                const isImage = asset.mimeType.startsWith("image/");
                return (
                  <div className="col-span-1 divide-y divide-neutral-200 rounded-sm border border-neutral-200 bg-white" key={asset.id}>
                    <div className="flex w-full items-start justify-between space-x-4 p-6">
                      {isImage ? (
                        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-sm border border-neutral-200">
                          <img src={asset.url} alt={asset.name} className="h-full w-full object-cover" width={80} height={80} loading="lazy" decoding="async" />
                        </div>
                      ) : (
                        <span className="inline-flex flex-shrink-0 rounded-sm bg-neutral-100 p-3 text-neutral-800 ring-4 ring-white">
                          <FileText size={32} />
                        </span>
                      )}
                      <div className="flex-1 truncate">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="truncate text-sm font-medium text-neutral-800">{asset.name}</h3>
                            <p className="mt-1 text-xs text-neutral-500">{formatFileSize(asset.size)}</p>
                            <div className="mt-2">
                              <Badge type={isImage ? "success" : "info"}>{isImage ? "IMAGE" : "ATTACHMENT"}</Badge>
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-neutral-400">Uploaded {dayjs().to(asset.updatedAt)}</p>
                      </div>
                    </div>
                    <div>
                      <div className="-mt-px flex divide-x divide-neutral-200">
                        <div className="flex w-0 flex-1">
                          <a
                            href={asset.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative -mr-px inline-flex w-0 flex-1 items-center justify-center border border-transparent py-4 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 hover:text-neutral-700"
                          >
                            <FileImage size={18} />
                            <span className="ml-3">View</span>
                          </a>
                        </div>
                        <div className="flex w-0 flex-1">
                          <button
                            onClick={() => {
                              setAssetToDelete(asset);
                              deleteModalOpen.open();
                            }}
                            className="relative inline-flex w-0 flex-1 items-center justify-center rounded-br border border-transparent py-4 text-sm font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={18} />
                            <span className="ml-3">Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <Empty title={"No assets yet"} description={"Upload files to use in your templates and campaigns."} ctaLabel="Upload assets" onCtaClick={openUploadDialog} />
          )
        ) : (
          <Skeleton type={"table"} />
        )}
      </Card>
      <Modal
        title={assetDeleteCopy.title}
        action={assetDeleteCopy.action}
        description={assetDeleteCopy.description}
        isOpen={deleteModalOpen.isOpen}
        onAction={() => {
          handleDelete();
          deleteModalOpen.close();
        }}
        type="danger"
        onToggle={() => {
          deleteModalOpen.close();
          setAssetToDelete(null);
        }}
      />
    </>
  );
}
