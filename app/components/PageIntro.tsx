const PageIntro = ({ title, text }: { title: string; text: string }) => {
  return (
    <>
      <h2>{title}</h2>
      <div className="content-center">
        <p className="intro">{text}</p>
      </div>
    </>
  );
};

export default PageIntro;