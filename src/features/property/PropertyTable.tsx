import { Download, Eye, Package, PencilLine, Trash2, Printer } from 'lucide-react'
import type { Property } from '../../types'
import { formatMoney } from '../../utils/format'
import { AppButton } from '../../components/common/AppButton'
import { StatusToggle } from '../shared/RecordParts'

export function PropertyTable({ properties, onView, onEdit, onExport, onPrint, onToggleStatus, onDelete }: { properties: Property[]; onView: (record: Property) => void; onEdit: (record: Property) => void; onExport: (record: Property) => void; onPrint: (record: Property) => void; onToggleStatus: (id: number) => void; onDelete: (id: number) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>Property item</th><th>Unit</th><th>Unit price</th><th>Quantity</th><th>Total value</th><th>Status</th><th>Added by</th><th /></tr></thead><tbody>
    {properties.map((item) => <tr key={item.id}><td><div className="property-cell"><span><Package size={18} /></span><div><strong>{item.name}</strong><small>{item.description}</small></div></div></td><td><strong>{item.unit}</strong></td><td><strong>{formatMoney(item.price)}</strong></td><td><span className="quantity">{item.quantity}</span></td><td><strong>{formatMoney(item.price * item.quantity)}</strong></td><td><StatusToggle active={item.active} onToggle={() => onToggleStatus(item.id)} /></td><td><span className="creator-name">{item.createdBy || 'Legacy record'}</span></td><td><div className="row-actions"><AppButton variant="icon" title="View" onClick={() => onView(item)}><Eye size={17} /></AppButton><AppButton variant="icon" title="Edit" onClick={() => onEdit(item)}><PencilLine size={16} /></AppButton><AppButton variant="icon" title="Export this property as PDF" onClick={() => onExport(item)}><Download size={16} /></AppButton><AppButton variant="icon" title="Print this property" onClick={() => onPrint(item)}><Printer size={16} /></AppButton><AppButton variant="icon" title="Delete" onClick={() => onDelete(item.id)}><Trash2 size={16} /></AppButton></div></td></tr>)}
  </tbody></table></div>
}
