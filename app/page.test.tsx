import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("처음 화면은 서비스 이름과 주소 입력 안내를 보여준다", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1, name: "feedme" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "웹 페이지 URL" })).toBeInTheDocument();
  expect(screen.getByText("읽고 싶은 페이지의 주소를 붙여넣으세요")).toBeInTheDocument();
});

test("웹 주소가 아니면 변환하지 않고 형식 안내를 보이며, 고치기 시작하면 사라진다", () => {
  render(<Home />);
  const input = screen.getByRole("textbox", { name: "웹 페이지 URL" });

  fireEvent.change(input, { target: { value: "stephango saw" } });
  fireEvent.click(screen.getByRole("button", { name: "변환" }));

  expect(screen.getByText(/http:\/\/ 또는 https:\/\/로 시작하는/)).toBeInTheDocument();
  expect(screen.getByText("읽고 싶은 페이지의 주소를 붙여넣으세요")).toBeInTheDocument();

  fireEvent.change(input, { target: { value: "https://" } });
  expect(screen.queryByText(/http:\/\/ 또는 https:\/\/로 시작하는/)).not.toBeInTheDocument();
});

test("지우기 버튼은 값이 있을 때만 보이고, 누르면 입력을 비우고 포커스를 돌려준다", () => {
  render(<Home />);
  const input = screen.getByRole("textbox", { name: "웹 페이지 URL" });
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();

  fireEvent.change(input, { target: { value: "https://example.com" } });
  fireEvent.click(screen.getByRole("button", { name: "지우기" }));

  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
});
