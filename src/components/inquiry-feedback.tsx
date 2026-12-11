export default function InquiryFeedback({ status, text, id }: { status: string; text: string; id: string }) {
  if (status === 'manual') return <div className='form-feedback'><label htmlFor={id}>Copy your inquiry, then paste it into WhatsApp:</label><textarea id={id} value={text} readOnly rows={5} onFocus={event => event.currentTarget.select()} /><a href='https://wa.me/message/C7WBEDY73CBVF1' target='_blank' rel='noreferrer'>Open WhatsApp</a></div>;
  if (status === 'sent') return <p className='form-feedback' role='status'>Your inquiry is ready in WhatsApp. Press send there to finish.</p>;
  if (status === 'copied') return <p className='form-feedback' role='status'>Your inquiry was copied. <a href='https://wa.me/message/C7WBEDY73CBVF1' target='_blank' rel='noreferrer'>Open WhatsApp</a> and paste it into the conversation.</p>;
  if (status === 'error') return <p className='form-feedback is-error' role='alert'>Please enter your name, valid email, session type, location, and message.</p>;
  return null;
}
