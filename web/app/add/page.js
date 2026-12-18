import AddForm from "./form";

export default function Add() {
  return (
    <>
      <h1>Add a school</h1>
      <p className="lede">The new school is saved on this laptop and then copies to the others through replication.</p>
      <div className="panel"><AddForm /></div>
    </>
  );
}
