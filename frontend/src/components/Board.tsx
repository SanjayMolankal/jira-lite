import React, { useEffect, useState } from 'react';
import { api } from '../api';
import IssueCard from './IssueCard';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';

const STATUSES = ['todo','in_progress','done'];

export default function Board({ projectId }: { projectId: string }) {
  const [issues, setIssues] = useState<any[]>([]);
  useEffect(()=>{ fetch(); }, [projectId]);

  async function fetch() {
    const res = await api.get(`/issues/project/${projectId}`);
    setIssues(res.data);
  }

  async function onDragEnd(result: DropResult) {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;
    // update on server
    await api.patch(`/issues/${draggableId}`, { status: newStatus });
    fetch();
  }

  const grouped = STATUSES.reduce((acc:any, s) => { acc[s] = issues.filter((i:any) => i.status===s); return acc; }, {} as any);

  return (
    <div>
      <h3>Kanban</h3>
      <DragDropContext onDragEnd={onDragEnd}>
        <div style={{display:'flex', gap:12}}>
          {STATUSES.map(status => (
            <Droppable droppableId={status} key={status}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} style={{flex:1, minHeight:200, background:'#f5f5f5', padding:8, borderRadius:6}}>
                  <h4 style={{textTransform:'capitalize'}}>{status.replace('_',' ')}</h4>
                  {grouped[status]?.map((issue:any, i:number) => (
                    <Draggable draggableId={issue.id} index={i} key={issue.id}>
                      {(p) => <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}><IssueCard issue={issue} /></div>}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      <AddIssue projectId={projectId} onAdded={fetch} />
    </div>
  );
}

function AddIssue({ projectId, onAdded }: any) {
  const [title, setTitle] = useState('');
  async function create() {
    if (!title) return;
    await api.post(`/issues/project/${projectId}`, { title, description:'', priority:'P3' });
    setTitle('');
    onAdded();
  }
  return (
    <div style={{marginTop:12}}>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="New issue title" />
      <button onClick={create}>Add</button>
    </div>
  );
}

