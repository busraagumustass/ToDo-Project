import type { StorageNotice } from '../lib/todoStore'

const messages: Record<StorageNotice, string> = {
  repaired: 'Bazı kayıtlar bozuktu ve onarıldı. Özgün verinin yedeği saklandı.',
  'backup-failed': 'Kayıtlar bozuk ve yedeklenemedi. Özgün veriyi korumak için değişiklikler kaydedilmiyor.',
  'newer-version': 'Kayıtlar uygulamanın daha yeni bir sürümüne ait. Veriyi korumak için değişiklikler kaydedilmiyor; sayfayı yenile.',
  'save-failed': 'Değişiklikler kaydedilemedi. Tarayıcı depolaması dolu veya kapalı olabilir.',
}

interface StorageAlertProps {
  notice: StorageNotice
  onDownloadBackup?: () => void
  onDismiss: () => void
}

function StorageAlert({ notice, onDownloadBackup, onDismiss }: StorageAlertProps) {
  return (
    <div className="storage-alert" role="alert">
      <span>{messages[notice]}</span>
      {onDownloadBackup && <button type="button" onClick={onDownloadBackup}>Yedeği indir</button>}
      {notice === 'repaired' && <button type="button" onClick={onDismiss}>Kapat</button>}
    </div>
  )
}

export default StorageAlert
