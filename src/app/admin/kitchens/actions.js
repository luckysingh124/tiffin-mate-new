/** The status moves allowed from a kitchen's current status (mirrors /api/admin/kitchens/[id]). */
export function kitchenActions(id, name, status) {
  const url = `/admin/kitchens/${id}`;
  const hint = 'The vendor sees this on their dashboard.';
  const actions = [];
  if (status === 'pending' || status === 'rejected')
    actions.push({
      label: 'Approve',
      icon: 'approve',
      url,
      body: { action: 'approve' },
      done: `${name} approved and listed`,
      confirm: { title: `Approve ${name}?`, description: 'It will be listed publicly and students can subscribe.' },
    });
  if (status === 'suspended')
    actions.push({
      label: 'Reinstate',
      icon: 'reinstate',
      url,
      body: { action: 'reinstate' },
      done: `${name} reinstated`,
      confirm: { title: `Reinstate ${name}?`, description: 'It will be listed publicly again and the suspension note is cleared.' },
    });
  if (status === 'pending')
    actions.push({
      label: 'Reject',
      icon: 'reject',
      url,
      body: { action: 'reject' },
      done: `${name} rejected`,
      danger: true,
      confirm: { title: `Reject ${name}?`, confirmLabel: 'Reject kitchen', note: { label: 'Reason', hint } },
    });
  if (status === 'approved')
    actions.push({
      label: 'Suspend',
      icon: 'suspend',
      url,
      body: { action: 'suspend' },
      done: `${name} suspended`,
      danger: true,
      confirm: {
        title: `Suspend ${name}?`,
        description: 'It disappears from browse right away. Existing subscriptions keep running.',
        confirmLabel: 'Suspend kitchen',
        note: { label: 'Reason', hint },
      },
    });
  return actions;
}
