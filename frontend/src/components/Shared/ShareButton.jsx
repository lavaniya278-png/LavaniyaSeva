const ShareButton = ({ title, text, url, children }) => {

  const handleShare = async () => {
    const shareData = {
      title: title ?? "Check this out!",
      text: text ?? "",
      url: url ?? window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  return (
    <button onClick={handleShare}>
      {children ?? "Share"}
    </button>
  );
};

export default ShareButton;
