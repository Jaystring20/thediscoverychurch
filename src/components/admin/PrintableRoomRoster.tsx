import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, Crown } from "lucide-react";

interface Registrant {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string;
  campus_slug: string | null;
  industry: string | null;
}

interface DormRoom {
  id: string;
  name: string;
  gender: string;
  capacity: number;
  is_reserved: boolean;
  label: string | null;
  leader_id: string | null;
  notes: string | null;
}

interface DormAssignment {
  id: string;
  registrant_id: string;
  room_id: string;
}

interface PrintableRoomRosterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dormRooms: DormRoom[];
  dormAssignments: DormAssignment[];
  registrants: Registrant[];
}

export const PrintableRoomRoster = ({
  open,
  onOpenChange,
  dormRooms,
  dormAssignments,
  registrants,
}: PrintableRoomRosterProps) => {
  const getRegistrant = (id: string) => registrants.find((r) => r.id === id);

  const getRoomOccupants = (roomId: string) =>
    dormAssignments
      .filter((a) => a.room_id === roomId)
      .map((a) => getRegistrant(a.registrant_id))
      .filter(Boolean) as Registrant[];

  const maleRooms = dormRooms
    .filter((r) => r.gender === "male")
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const femaleRooms = dormRooms
    .filter((r) => r.gender === "female")
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const buildRoomRows = (rooms: DormRoom[]) =>
      rooms.map((room) => {
        const occupants = getRoomOccupants(room.id);
        const emptySlots = Math.max(0, room.capacity - occupants.length);
        const leader = room.leader_id;
        const reservedLabel = room.is_reserved ? (room.label || 'Reserved') : '';
        const notesHtml = room.is_reserved && room.notes
          ? `<tr><td colspan="7" style="padding:2px 8px;font-size:11px;color:#666;font-style:italic;border:1px solid #ccc;border-top:none;">${room.notes}</td></tr>`
          : '';

        const occupantRows = occupants.map((occ, idx) => {
          const isLeader = occ.id === leader;
          const bg = isLeader ? 'background:#fef3c7;' : '';
          const bold = isLeader ? 'font-weight:700;' : 'font-weight:600;';
          const roleCell = isLeader ? '<span style="font-weight:700;">👑 Leader</span>' : '';
          return `<tr style="${bg}">
            <td style="padding:3px 8px;border:1px solid #ddd;">${idx + 1}</td>
            <td style="padding:3px 8px;border:1px solid #ddd;${bold}">${occ.name}</td>
            <td style="padding:3px 8px;border:1px solid #ddd;">${occ.campus_slug || '—'}</td>
            <td style="padding:3px 8px;border:1px solid #ddd;">${occ.phone || '—'}</td>
            <td style="padding:3px 8px;border:1px solid #ddd;">${occ.industry || '—'}</td>
            <td style="padding:3px 8px;border:1px solid #ddd;">${roleCell}</td>
          </tr>`;
        }).join('');

        const emptyRows = Array.from({ length: emptySlots }).map((_, idx) =>
          `<tr>
            <td style="padding:3px 8px;border:1px solid #ddd;color:#999;">${occupants.length + idx + 1}</td>
            <td colspan="5" style="padding:3px 8px;border:1px solid #ddd;color:#999;font-style:italic;">— empty —</td>
          </tr>`
        ).join('');

        return `
          <div style="margin-bottom:16px;page-break-inside:avoid;">
            <div style="background:#f3f4f6;padding:4px 8px;border:1px solid #ccc;border-bottom:none;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-weight:700;font-size:13px;">${room.name} ${reservedLabel ? `<span style="background:#fef3c7;padding:1px 6px;border-radius:4px;font-size:11px;font-weight:400;">${reservedLabel}</span>` : ''}</span>
              <span style="font-size:11px;color:#666;">${occupants.length}/${room.capacity}</span>
            </div>
            ${notesHtml}
            <table style="width:100%;border-collapse:collapse;font-size:12px;">
              <thead>
                <tr style="background:#f9fafb;">
                  <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:5%;">#</th>
                  <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:30%;">Name</th>
                  <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:18%;">Campus</th>
                  <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:18%;">Phone</th>
                  <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:20%;">Industry</th>
                  <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:9%;">Role</th>
                </tr>
              </thead>
              <tbody>${occupantRows}${emptyRows}</tbody>
            </table>
          </div>`;
      }).join('');

    const htmlContent = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Room Roster — Camp Check-In</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 20px; color: #111; }
  @media print { body { margin: 0; } }
  @page { margin: 15mm; }
</style></head><body>
<div style="text-align:center;margin-bottom:16px;">
  <h1 style="font-size:20px;margin:0;">Camp Meeting — Room Roster</h1>
  <p style="font-size:13px;color:#666;margin:4px 0;">Printed ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
</div>
<div style="font-size:13px;color:#666;margin-bottom:16px;">
  Total rooms: ${dormRooms.length} &nbsp;|&nbsp; Assigned campers: ${dormAssignments.length} &nbsp;|&nbsp; Total capacity: ${dormRooms.reduce((s, r) => s + r.capacity, 0)}
</div>
${maleRooms.length > 0 ? `<h2 style="font-size:16px;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:12px;">Male Rooms (${maleRooms.length})</h2>${buildRoomRows(maleRooms)}` : ''}
${femaleRooms.length > 0 ? `<div style="page-break-before:always;"></div><h2 style="font-size:16px;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:12px;">Female Rooms (${femaleRooms.length})</h2>${buildRoomRows(femaleRooms)}` : ''}
</body></html>`;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const renderRoomTable = (rooms: DormRoom[], genderLabel: string) => (
    <div className="print-roster-section">
      <h2 className="text-lg font-bold border-b-2 border-foreground pb-1 mb-3 print:text-black">
        {genderLabel} Rooms ({rooms.length})
      </h2>
      {rooms.map((room) => {
        const occupants = getRoomOccupants(room.id);
        const emptySlots = Math.max(0, room.capacity - occupants.length);
        const leader = room.leader_id ? getRegistrant(room.leader_id) : null;

        return (
          <div key={room.id} className="mb-4 print:break-inside-avoid">
            <div className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-t border border-b-0 print:bg-gray-100 print:border-gray-400">
              <span className="font-semibold text-sm">{room.name}</span>
              {room.is_reserved && room.label && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 print:bg-gray-200 print:text-black">
                  {room.label}
                </span>
              )}
              {room.is_reserved && !room.label && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 print:bg-gray-200 print:text-black">
                  Reserved
                </span>
              )}
              <span className="text-xs text-muted-foreground ml-auto print:text-gray-600">
                {occupants.length}/{room.capacity}
              </span>
            </div>
            {room.is_reserved && room.notes && (
              <div className="px-2 py-1 text-[11px] text-muted-foreground italic border-x border-border print:border-gray-400 bg-muted/20 print:bg-white">
                {room.notes}
              </div>
            )}
            <table className="w-full text-xs border border-border print:border-gray-400">
              <thead>
                <tr className="bg-muted/30 print:bg-gray-50">
                  <th className="text-left px-2 py-1 border-b print:border-gray-300 w-[5%]">#</th>
                  <th className="text-left px-2 py-1 border-b print:border-gray-300 w-[30%]">Name</th>
                  <th className="text-left px-2 py-1 border-b print:border-gray-300 w-[18%]">Campus</th>
                  <th className="text-left px-2 py-1 border-b print:border-gray-300 w-[18%]">Phone</th>
                  <th className="text-left px-2 py-1 border-b print:border-gray-300 w-[20%]">Industry</th>
                  <th className="text-left px-2 py-1 border-b print:border-gray-300 w-[9%]">Role</th>
                </tr>
              </thead>
              <tbody>
                {occupants.map((occ, idx) => {
                  const isLeader = occ.id === room.leader_id;
                  return (
                    <tr key={occ.id} className={isLeader ? "bg-amber-500/15 text-foreground print:bg-gray-100" : ""}>
                      <td className="px-2 py-1 border-b print:border-gray-200">{idx + 1}</td>
                      <td className="px-2 py-1 border-b print:border-gray-200 font-semibold">
                        {occ.name}
                      </td>
                      <td className="px-2 py-1 border-b print:border-gray-200">{occ.campus_slug || "—"}</td>
                      <td className="px-2 py-1 border-b print:border-gray-200">{occ.phone || "—"}</td>
                      <td className="px-2 py-1 border-b print:border-gray-200">{occ.industry || "—"}</td>
                      <td className="px-2 py-1 border-b print:border-gray-200">
                        {isLeader && (
                          <span className="inline-flex items-center gap-0.5 text-amber-500 print:text-black font-semibold">
                            <Crown className="h-3 w-3" /> Leader
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {Array.from({ length: emptySlots }).map((_, idx) => (
                  <tr key={`empty-${idx}`}>
                    <td className="px-2 py-1 border-b print:border-gray-200 text-muted-foreground">
                      {occupants.length + idx + 1}
                    </td>
                    <td className="px-2 py-1 border-b print:border-gray-200 text-muted-foreground italic" colSpan={5}>
                      — empty —
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto print:max-w-none print:max-h-none print:overflow-visible print:shadow-none print:border-none print:p-0">
        <DialogHeader className="print:hidden">
          <DialogTitle className="flex items-center justify-between">
            <span>Room Roster — Camp Check-In</span>
            <Button onClick={handlePrint} size="sm" className="gap-1.5">
              <Printer className="h-4 w-4" /> Print
            </Button>
          </DialogTitle>
        </DialogHeader>

        {/* Print-only header */}
        <div className="hidden print:block text-center mb-4">
          <h1 className="text-xl font-bold">Camp Meeting — Room Roster</h1>
          <p className="text-sm text-gray-500">
            Printed {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        <div className="space-y-6 print:space-y-4">
          {/* Summary */}
          <div className="text-sm text-muted-foreground print:text-gray-600 flex gap-4 flex-wrap">
            <span>Total rooms: {dormRooms.length}</span>
            <span>Assigned campers: {dormAssignments.length}</span>
            <span>Total capacity: {dormRooms.reduce((s, r) => s + r.capacity, 0)}</span>
          </div>

          {maleRooms.length > 0 && renderRoomTable(maleRooms, "Male")}
          
          {femaleRooms.length > 0 && (
            <div className="print:break-before-page">
              {renderRoomTable(femaleRooms, "Female")}
            </div>
          )}
        </div>
      </DialogContent>

      {/* Print styles */}
      <style>{`
        @media print {
          body > *:not([data-radix-portal]) { display: none !important; }
          [data-radix-portal] [role="dialog"] {
            position: static !important;
            transform: none !important;
            max-width: 100% !important;
            max-height: none !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          [data-radix-portal] [data-state] {
            background: white !important;
          }
          .print-roster-section { break-inside: avoid-page; }
        }
      `}</style>
    </Dialog>
  );
};
