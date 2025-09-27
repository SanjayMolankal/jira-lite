import React from 'react';

export default function IssueCard({ issue }: { issue: any }) {
  return (
    <div style={{border:'1px solid #ddd', borderRadius:6, padding:8, marginBottom:8, background:'#fff'}}>
      <div style={{fontWeight:600}}>{issue.title}</div>
      <div style={{fontSize:12, color:'#666'}}>{issue.priority} · {issue.status}</div>
    </div>
  );
}

